import { randomInt } from "node:crypto";

const DEFAULT_SYMBOL_WEIGHTS = Object.freeze({
  SEVEN: 1,
  WATERMELON: 2,
  GRAPES: 3,
  ORANGE: 4,
  CHERRY: 5,
});

let SYMBOL_WEIGHTS = { ...DEFAULT_SYMBOL_WEIGHTS };

const PAYTABLE = Object.freeze({
  SEVEN: Object.freeze({ 3: 1, 4: 2, 5: 3 }),
  WATERMELON: Object.freeze({ 3: 1, 4: 2, 5: 3 }),
  GRAPES: Object.freeze({ 3: 1, 4: 2, 5: 3 }),
  ORANGE: Object.freeze({ 3: 1, 4: 2, 5: 3 }),
  CHERRY: Object.freeze({ 3: 1, 4: 2, 5: 3 }),
});

const THEMED_PAYTABLE = Object.freeze({
  SEVEN: Object.freeze({ 3: 3, 4: 6, 5: 12 }),
  WATERMELON: Object.freeze({ 3: 2, 4: 4, 5: 8 }),
  GRAPES: Object.freeze({ 3: 2, 4: 4, 5: 7 }),
  ORANGE: Object.freeze({ 3: 1, 4: 3, 5: 6 }),
  CHERRY: Object.freeze({ 3: 1, 4: 2, 5: 5 }),
});

const TENOCHTITLAN_PAYTABLE = Object.freeze({
  wild: Object.freeze({ 3: 40, 4: 120, 5: 350 }),
  scatter: Object.freeze({ 3: 15, 4: 60, 5: 200 }),
  montezuma: Object.freeze({ 3: 24, 4: 75, 5: 220 }),
  quetzal: Object.freeze({ 3: 20, 4: 60, 5: 180 }),
  jaguar: Object.freeze({ 3: 16, 4: 48, 5: 140 }),
  eagle: Object.freeze({ 3: 14, 4: 40, 5: 110 }),
  tlaloc: Object.freeze({ 3: 12, 4: 32, 5: 90 }),
  pyramid: Object.freeze({ 3: 10, 4: 26, 5: 70 }),
  jade: Object.freeze({ 3: 8, 4: 20, 5: 55 }),
  obsidian: Object.freeze({ 3: 6, 4: 16, 5: 45 }),
  goblet: Object.freeze({ 3: 5, 4: 14, 5: 38 }),
  tonatiuh: Object.freeze({ 3: 5, 4: 12, 5: 32 }),
});

export const TENOCHTITLAN_SYMBOLS = Object.freeze(Object.keys(TENOCHTITLAN_PAYTABLE));

export const CURRENCY_CONFIG = Object.freeze({
  USD: Object.freeze({
    code: "USD",
    name: "US Dollars",
    symbol: "$",
    label: "USD ($)",
    creditRate: 0.25,
  }),
  MXN: Object.freeze({
    code: "MXN",
    name: "Mexican Pesos",
    symbol: "$",
    label: "MXN (Pesos)",
    creditRate: 5.0,
  }),
});

export function normalizeCurrency(currency) {
  const code = String(currency || "USD").toUpperCase();
  return CURRENCY_CONFIG[code] ? code : "USD";
}

export function formatRewardMoney(credits, currency = "USD") {
  const code = normalizeCurrency(currency);
  const cfg = CURRENCY_CONFIG[code];
  const numericCredits = Number.isFinite(Number(credits)) ? Number(credits) : 0;
  const amount = Math.round(numericCredits * cfg.creditRate * 100) / 100;
  const absFormatted = Math.abs(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const sign = amount < 0 ? "-" : "";
  return {
    currency: code,
    creditRate: cfg.creditRate,
    credits: numericCredits,
    amount,
    formatted: `${sign}${cfg.symbol}${absFormatted} ${code}`,
  };
}

export const PAYLINES = Object.freeze([
  Object.freeze([1, 1, 1, 1, 1]),
  Object.freeze([0, 0, 0, 0, 0]),
  Object.freeze([2, 2, 2, 2, 2]),
  Object.freeze([0, 1, 2, 1, 0]),
  Object.freeze([2, 1, 0, 1, 2]),
  Object.freeze([0, 0, 1, 2, 2]),
  Object.freeze([2, 2, 1, 0, 0]),
  Object.freeze([1, 0, 0, 0, 1]),
  Object.freeze([1, 2, 2, 2, 1]),
  Object.freeze([0, 1, 1, 1, 0]),
]);

export const PAYLINES_15 = Object.freeze([
  ...PAYLINES,
  Object.freeze([0, 0, 2, 0, 0]),
  Object.freeze([2, 2, 0, 2, 2]),
  Object.freeze([1, 0, 2, 0, 1]),
  Object.freeze([1, 2, 0, 2, 1]),
  Object.freeze([0, 2, 1, 2, 0]),
]);

export const PAYLINES_20 = Object.freeze([
  Object.freeze([1, 1, 1, 1, 1]),
  Object.freeze([0, 0, 0, 0, 0]),
  Object.freeze([2, 2, 2, 2, 2]),
  Object.freeze([0, 1, 2, 1, 0]),
  Object.freeze([2, 1, 0, 1, 2]),
  Object.freeze([0, 0, 1, 0, 0]),
  Object.freeze([2, 2, 1, 2, 2]),
  Object.freeze([1, 0, 0, 0, 1]),
  Object.freeze([1, 2, 2, 2, 1]),
  Object.freeze([0, 1, 1, 1, 0]),
  Object.freeze([2, 1, 1, 1, 2]),
  Object.freeze([1, 0, 1, 0, 1]),
  Object.freeze([1, 2, 1, 2, 1]),
  Object.freeze([0, 1, 0, 1, 0]),
  Object.freeze([2, 1, 2, 1, 2]),
  Object.freeze([0, 2, 0, 2, 0]),
  Object.freeze([2, 0, 2, 0, 2]),
  Object.freeze([0, 0, 2, 0, 0]),
  Object.freeze([2, 2, 0, 2, 2]),
  Object.freeze([1, 1, 0, 1, 1]),
]);

const SLOT_COUNT = 5;
const ROW_COUNT = 3;
const BONUS_SIZE = 3;
export const FORTUNE_WHEEL_MULTIPLIERS = Object.freeze([1, 2, 3, 5, 8, 10]);
const FORTUNE_TRIGGER_OUTCOMES = 20;

export const THEMED_SLOT_MACHINES = Object.freeze({
  "cosmic-slots": Object.freeze({
    id: "cosmic-slots",
    theme: "cosmic",
    family: "signature",
    rows: 3,
    paylineCount: 10,
    isVariance: false,
    name: "Cosmic Fortune",
    subtitle: "Celestial Star Crown 2× Boost",
    featureName: "Starlight Crown 2×",
    featureRule: "Payline wins led by Star Crown pay 2× multiplier.",
    aliases: Object.freeze(["cosmic", "cosmic-slots", "cosmic-reel", "cosmic-fortune"]),
    weights: Object.freeze({ SEVEN: 2, WATERMELON: 3, GRAPES: 3, ORANGE: 4, CHERRY: 4 }),
    wheelOdds: 14,
    bonusMultiplier: 1,
    scatterSymbol: null,
    crownBoost: 2,
  }),
  "pharaoh-slots": Object.freeze({
    id: "pharaoh-slots",
    theme: "pharaoh",
    family: "signature",
    rows: 3,
    paylineCount: 10,
    isVariance: false,
    name: "Pharaoh's Golden Tomb",
    subtitle: "2× Tomb Relic Crossword Bonus",
    featureName: "Tomb Relic 2×",
    featureRule: "Every completed 3×3 Tomb Relic row or column pays 2× line bet.",
    aliases: Object.freeze(["pharaoh", "pharaoh-slots", "pharaoh-tomb", "pharaohs-tomb", "egypt"]),
    weights: Object.freeze({ SEVEN: 2, WATERMELON: 3, GRAPES: 3, ORANGE: 4, CHERRY: 4 }),
    wheelOdds: 15,
    bonusMultiplier: 2,
    scatterSymbol: null,
    crownBoost: 1,
  }),
  "dragon-slots": Object.freeze({
    id: "dragon-slots",
    theme: "dragon",
    family: "signature",
    rows: 3,
    paylineCount: 10,
    isVariance: false,
    name: "Imperial Dragon Dynasty",
    subtitle: "Imperial Dragon Triple-Pay Reels",
    featureName: "Dragon Dynasty 3×",
    featureRule: "Imperial Dragon top-symbol paylines pay 3× line multiplier.",
    aliases: Object.freeze(["dragon", "dragon-slots", "dragon-fortune", "dragon-dynasty", "emerald"]),
    weights: Object.freeze({ SEVEN: 2, WATERMELON: 3, GRAPES: 3, ORANGE: 4, CHERRY: 4 }),
    wheelOdds: 14,
    bonusMultiplier: 1,
    scatterSymbol: null,
    crownBoost: 3,
  }),
  "cyber-slots": Object.freeze({
    id: "cyber-slots",
    theme: "cyber",
    family: "signature",
    rows: 3,
    paylineCount: 10,
    isVariance: false,
    name: "Cyber Vault 2099",
    subtitle: "Overclocked 1-in-10 Vault Wheel",
    featureName: "Overclock Wheel (1/10)",
    featureRule: "Vault Wheel triggers on 1 in 10 spins for 1×–10× bonus multipliers.",
    aliases: Object.freeze(["cyber", "cyber-slots", "cyber-jackpot", "cyber-vault-2099"]),
    weights: Object.freeze({ SEVEN: 2, WATERMELON: 3, GRAPES: 4, ORANGE: 4, CHERRY: 4 }),
    wheelOdds: 10,
    bonusMultiplier: 1,
    scatterSymbol: null,
    crownBoost: 1,
  }),
  "pirate-slots": Object.freeze({
    id: "pirate-slots",
    theme: "pirate",
    family: "signature",
    rows: 3,
    paylineCount: 10,
    isVariance: false,
    name: "Corsair Kraken Plunder",
    subtitle: "3+ Treasure Chest Scatter Pays",
    featureName: "Kraken Chest Scatter",
    featureRule: "3 or more Treasure Chests anywhere on the 5×3 reels award +3× line bet.",
    aliases: Object.freeze(["pirate", "pirate-slots", "pirate-gold", "corsair-plunder", "abyssal"]),
    weights: Object.freeze({ SEVEN: 2, WATERMELON: 4, GRAPES: 3, ORANGE: 3, CHERRY: 4 }),
    wheelOdds: 15,
    bonusMultiplier: 1,
    scatterSymbol: "WATERMELON",
    crownBoost: 1,
  }),
  "western-slots": Object.freeze({
    id: "western-slots",
    theme: "western",
    family: "signature",
    rows: 3,
    paylineCount: 10,
    isVariance: false,
    name: "Outlaw Gold Rush",
    subtitle: "High-Hit Sheriff Star & Bounty Wheel",
    featureName: "Gold Bounty (1/12)",
    featureRule: "2× Sheriff Star paylines plus 1-in-12 Bounty Wheel triggers.",
    aliases: Object.freeze(["western", "western-slots", "western-gold", "outlaw-gold-rush", "crimson"]),
    weights: Object.freeze({ SEVEN: 2, WATERMELON: 3, GRAPES: 3, ORANGE: 4, CHERRY: 4 }),
    wheelOdds: 12,
    bonusMultiplier: 1,
    scatterSymbol: null,
    crownBoost: 2,
  }),
  "roaring-forties": Object.freeze({
    id: "roaring-forties",
    theme: "roaring",
    family: "variance",
    name: "Roaring Forties",
    category: "CLASSIC",
    subtitle: "40 Lines · Stacked WILD",
    featureName: "BONUS: STACKED WILD",
    featureRule: "Stacked Wild covers reels 2, 3 & 4. Golden Scatter pays 20×–500× Total Bet.",
    aliases: Object.freeze(["roaring", "roaringforties", "roaring-forties"]),
    rows: 4,
    paylineCount: 40,
    isVariance: true,
    weights: Object.freeze({
      SEVEN: 2,
      BELL: 3,
      WATERMELON: 4,
      GRAPES: 5,
      CHERRY: 6,
      WILD: 2,
      SCATTER: 1,
    }),
    wheelOdds: 0,
    bonusMultiplier: 1,
    scatterSymbol: "SCATTER",
    stackedWildCols: Object.freeze([1, 2, 3]),
    maxFeatureMultiplier: 1,
    crownBoost: 1,
  }),
  "aztec-temple": Object.freeze({
    id: "aztec-temple",
    theme: "aztec",
    family: "variance",
    name: "Aztec Sun Temple",
    category: "ADVENTURE",
    subtitle: "Solar Bonus · Up to ×10",
    featureName: "SOLAR BONUS: UP TO ×10",
    featureRule: "Solar Multiplier ignites random wins up to ×10; 3+ Temples unlock Free Spins.",
    aliases: Object.freeze(["aztec", "aztectemple", "aztec-temple", "aztec-sun-temple"]),
    rows: 4,
    paylineCount: 25,
    isVariance: true,
    weights: Object.freeze({
      SEVEN: 2,
      BELL: 3,
      WATERMELON: 4,
      GRAPES: 5,
      CHERRY: 6,
      WILD: 2,
      SCATTER: 2,
    }),
    wheelOdds: 14,
    bonusMultiplier: 1,
    scatterSymbol: "SCATTER",
    stackedWildCols: Object.freeze([2]),
    maxFeatureMultiplier: 10,
    crownBoost: 1,
  }),
  "cyber-vault": Object.freeze({
    id: "cyber-vault",
    theme: "cybervault",
    family: "variance",
    name: "Cyber Neon Vault",
    category: "NEON",
    subtitle: "Vault Hack · Up to ×12",
    featureName: "VAULT HACK: UP TO ×12",
    featureRule: "Vault Hack amplifies line hits up to ×12 with stacked Hack Wilds on reels 2–4.",
    aliases: Object.freeze(["cybervault", "cyberneonvault", "cyber-vault", "cyber-neon-vault"]),
    rows: 4,
    paylineCount: 30,
    isVariance: true,
    weights: Object.freeze({
      SEVEN: 2,
      BELL: 3,
      WATERMELON: 4,
      GRAPES: 5,
      CHERRY: 6,
      WILD: 2,
      SCATTER: 2,
    }),
    wheelOdds: 12,
    bonusMultiplier: 1,
    scatterSymbol: "SCATTER",
    stackedWildCols: Object.freeze([1, 2, 3]),
    maxFeatureMultiplier: 12,
    crownBoost: 1,
  }),
  "jungle-slots": Object.freeze({
    id: "jungle-slots",
    theme: "jungle",
    family: "signature",
    name: "Jungle Temple Riches",
    category: "JUNGLE",
    subtitle: "Vine Wilds ×2 · Monkey Scatter Pays Anywhere",
    featureName: "VINE WILDS: ×2 MULTIPLIER",
    featureRule: "Jungle Vine Wilds substitute and double line wins; 3+ Monkey Scatters pay anywhere.",
    aliases: Object.freeze(["jungle", "jungle-slots", "jungle-temple-riches"]),
    rows: 3,
    paylineCount: 10,
    isVariance: false,
    weights: Object.freeze({
      SEVEN: 2,
      WATERMELON: 3,
      GRAPES: 3,
      ORANGE: 4,
      CHERRY: 4,
      WILD: 3,
      SCATTER: 3,
    }),
    wheelOdds: 16,
    bonusMultiplier: 1,
    scatterSymbol: "SCATTER",
    stackedWildCols: Object.freeze([]),
    maxFeatureMultiplier: 2,
    crownBoost: 1,
  }),
  "norse-slots": Object.freeze({
    id: "norse-slots",
    theme: "norse",
    family: "signature",
    name: "Asgard Thunder Reels",
    category: "NORSE",
    subtitle: "Hammer Wilds Stack · Rune Bonus Wheel 1/14",
    featureName: "THOR'S HAMMER: STACKED WILD",
    featureRule: "Hammer Wilds stack on the center reel and award a 1-in-14 Thunder Bonus Wheel spin.",
    aliases: Object.freeze(["norse", "norse-slots", "asgard-thunder-reels"]),
    rows: 3,
    paylineCount: 15,
    isVariance: false,
    weights: Object.freeze({
      SEVEN: 2,
      WATERMELON: 3,
      GRAPES: 3,
      ORANGE: 4,
      CHERRY: 4,
      WILD: 2,
      SCATTER: 2,
    }),
    wheelOdds: 14,
    bonusMultiplier: 1,
    scatterSymbol: "SCATTER",
    stackedWildCols: Object.freeze([2]),
    maxFeatureMultiplier: 3,
    crownBoost: 1,
  }),
  "tenochtitlan-sun-stone": Object.freeze({
    id: "tenochtitlan-sun-stone",
    theme: "tenochtitlan",
    family: "signature",
    name: "Tenochtitlan: Sun Stone",
    category: "AZTEC",
    subtitle: "20 Lines · Frozen Wilds & 3× Solar Spins",
    featureName: "FROZEN WILDS · 3× SOLAR SPINS",
    featureRule: "Quetzalcoatl Wilds freeze for 1 spin; 3+ Sun Stone Scatters trigger 8 Solar Free Spins at 3× wins.",
    aliases: Object.freeze([
      "tenochtitlan",
      "tenochtitlan-sun-stone",
      "tenochtitlan-slots",
      "sunstone",
      "sun-stone",
    ]),
    rows: 3,
    paylineCount: 20,
    isVariance: false,
    supportsFrozenWilds: true,
    freeSpinsTrigger: 3,
    freeSpinsAward: 8,
    freeSpinMultiplier: 3,
    weights: Object.freeze({
      wild: 5,
      scatter: 4,
      montezuma: 7,
      quetzal: 8,
      jaguar: 9,
      eagle: 10,
      tlaloc: 11,
      pyramid: 13,
      jade: 14,
      obsidian: 15,
      goblet: 16,
      tonatiuh: 16,
    }),
    wheelOdds: 0,
    bonusMultiplier: 1,
    scatterSymbol: "scatter",
    stackedWildCols: Object.freeze([]),
    maxFeatureMultiplier: 3,
    crownBoost: 1,
  }),
  "neon-royale": Object.freeze({
    id: "neon-royale",
    theme: "neon",
    family: "variance",
    name: "Neon Royale Jackpot",
    category: "NEON",
    subtitle: "5×4 Neon Variance · 40 Lines · Stacked Neon Wilds & 500× Jackpot Scatter",
    featureName: "NEON JACKPOT: STACKED WILD",
    featureRule: "Stacked Neon Wilds expand on reels 2–4 across 40 paylines; 5× Jackpot Scatters pay 500×.",
    aliases: Object.freeze(["neon", "neon-royale", "neon-royale-jackpot"]),
    rows: 4,
    paylineCount: 40,
    isVariance: true,
    weights: Object.freeze({
      SEVEN: 2,
      BELL: 3,
      WATERMELON: 4,
      GRAPES: 5,
      CHERRY: 6,
      WILD: 2,
      SCATTER: 2,
    }),
    wheelOdds: 11,
    bonusMultiplier: 1,
    scatterSymbol: "SCATTER",
    stackedWildCols: Object.freeze([1, 2, 3]),
    maxFeatureMultiplier: 10,
    crownBoost: 1,
  }),
  "lounge-vault-777": Object.freeze({
    id: "lounge-vault-777",
    theme: "loungevault",
    family: "variance",
    name: "Lounge Vault 777",
    category: "NEON",
    subtitle: "5×4 Dark Neon Lounge · 40 Lines · Royal Cocktail Spins & Midnight Wilds",
    featureName: "ROYAL COCKTAIL SPINS · MIDNIGHT WILDS",
    featureRule: "Midnight Wilds expand across reels 2–4 with VIP Host multipliers up to 10×; 3+ Scatters trigger Royal Cocktail Spins.",
    aliases: Object.freeze([
      "loungevault",
      "lounge-vault",
      "lounge-vault-777",
      "royal-cocktail",
      "royal-cocktail-spins",
      "midnight-wilds",
    ]),
    rows: 4,
    paylineCount: 40,
    isVariance: true,
    weights: Object.freeze({
      VAULT: 2,
      CROWN: 2,
      "777": 3,
      COCKTAIL: 3,
      DICE: 4,
      A: 5,
      K: 5,
      Q: 6,
      J: 6,
      10: 7,
      WILD: 2,
      SCATTER: 2,
    }),
    wheelOdds: 10,
    bonusMultiplier: 1,
    scatterSymbol: "SCATTER",
    stackedWildCols: Object.freeze([1, 2, 3]),
    maxFeatureMultiplier: 10,
    crownBoost: 1,
  }),
});

export const THEMED_SLOT_IDS = Object.freeze(Object.keys(THEMED_SLOT_MACHINES));
export const VARIANCE_SLOT_IDS = Object.freeze(
  THEMED_SLOT_IDS.filter((id) => THEMED_SLOT_MACHINES[id].isVariance),
);

// Canonical catalog entries combining Lucky Classic + all themed cabinets
const LUCKY_CLASSIC_CATALOG_ENTRY = Object.freeze({
  id: "lucky",
  playId: "slots",
  name: "Lucky Slots",
  family: "classic",
  rows: ROW_COUNT,
  paylines: PAYLINES.length,
  aliases: Object.freeze(["slots", "fortune-slots", "mechanical-slots", "slots-3d", "lucky", "lucky-slots"]),
});

const CATALOG_ORDER = Object.freeze([
  "lounge-vault-777",
  "roaring-forties",
  "aztec-temple",
  "cyber-vault",
  "neon-royale",
  "tenochtitlan-sun-stone",
  "cosmic-slots",
  "pharaoh-slots",
  "dragon-slots",
  "cyber-slots",
  "pirate-slots",
  "western-slots",
  "jungle-slots",
  "norse-slots",
]);

export function getSlotCatalogEntries() {
  const themed = CATALOG_ORDER.map((playId) => {
    const m = THEMED_SLOT_MACHINES[playId];
    return {
      id: m.theme,
      playId: m.id,
      name: m.name,
      family: m.family || (m.isVariance ? "variance" : "signature"),
      rows: m.rows ?? ROW_COUNT,
      paylines: m.paylineCount ?? PAYLINES.length,
      subtitle: m.subtitle,
      featureName: m.featureName,
      featureRule: m.featureRule,
      aliases: [...(m.aliases || [m.theme, m.id])],
    };
  });
  return [...themed, { ...LUCKY_CLASSIC_CATALOG_ENTRY, aliases: [...LUCKY_CLASSIC_CATALOG_ENTRY.aliases] }];
}

export function getSlotKnownGameIds() {
  return ["slots", "fortune-slots", ...THEMED_SLOT_IDS];
}

export function getSlotRouteAliasMap() {
  const map = {};
  for (const entry of getSlotCatalogEntries()) {
    map[entry.id] = entry.id;
    map[entry.playId] = entry.id;
    for (const alias of entry.aliases || []) {
      map[String(alias).toLowerCase()] = entry.id;
    }
  }
  return map;
}

// 40 distinct 5-column x 4-row paylines (rows 0..3)
export const PAYLINES_5X4 = Object.freeze([
  Object.freeze([0, 0, 0, 0, 0]),
  Object.freeze([1, 1, 1, 1, 1]),
  Object.freeze([2, 2, 2, 2, 2]),
  Object.freeze([3, 3, 3, 3, 3]),
  Object.freeze([0, 1, 2, 1, 0]),
  Object.freeze([3, 2, 1, 2, 3]),
  Object.freeze([1, 2, 3, 2, 1]),
  Object.freeze([2, 1, 0, 1, 2]),
  Object.freeze([0, 0, 1, 2, 3]),
  Object.freeze([3, 3, 2, 1, 0]),
  Object.freeze([0, 1, 1, 1, 0]),
  Object.freeze([3, 2, 2, 2, 3]),
  Object.freeze([1, 0, 0, 0, 1]),
  Object.freeze([2, 3, 3, 3, 2]),
  Object.freeze([1, 1, 2, 3, 3]),
  Object.freeze([2, 2, 1, 0, 0]),
  Object.freeze([0, 1, 2, 3, 3]),
  Object.freeze([3, 2, 1, 0, 0]),
  Object.freeze([0, 1, 0, 1, 0]),
  Object.freeze([1, 0, 1, 0, 1]),
  Object.freeze([1, 2, 1, 2, 1]),
  Object.freeze([2, 1, 2, 1, 2]),
  Object.freeze([2, 3, 2, 3, 2]),
  Object.freeze([3, 2, 3, 2, 3]),
  Object.freeze([0, 0, 1, 0, 0]),
  Object.freeze([1, 1, 0, 1, 1]),
  Object.freeze([2, 2, 3, 2, 2]),
  Object.freeze([3, 3, 2, 3, 3]),
  Object.freeze([0, 2, 0, 2, 0]),
  Object.freeze([1, 3, 1, 3, 1]),
  Object.freeze([2, 0, 2, 0, 2]),
  Object.freeze([3, 1, 3, 1, 3]),
  Object.freeze([0, 2, 3, 2, 0]),
  Object.freeze([3, 1, 0, 1, 3]),
  Object.freeze([1, 0, 2, 0, 1]),
  Object.freeze([2, 3, 1, 3, 2]),
  Object.freeze([0, 3, 3, 3, 0]),
  Object.freeze([3, 0, 0, 0, 3]),
  Object.freeze([1, 2, 0, 2, 1]),
  Object.freeze([2, 1, 3, 1, 2]),
]);

const VARIANCE_PAYTABLES = Object.freeze({
  "roaring-forties": Object.freeze({
    SEVEN: Object.freeze({ 3: 40, 4: 200, 5: 1000 }),
    BELL: Object.freeze({ 3: 20, 4: 80, 5: 300 }),
    WATERMELON: Object.freeze({ 3: 15, 4: 50, 5: 200 }),
    GRAPES: Object.freeze({ 3: 15, 4: 50, 5: 200 }),
    CHERRY: Object.freeze({ 3: 10, 4: 25, 5: 100 }),
  }),
  "aztec-temple": Object.freeze({
    SEVEN: Object.freeze({ 3: 32, 4: 160, 5: 800 }),
    BELL: Object.freeze({ 3: 18, 4: 65, 5: 250 }),
    WATERMELON: Object.freeze({ 3: 12, 4: 45, 5: 180 }),
    GRAPES: Object.freeze({ 3: 12, 4: 45, 5: 180 }),
    CHERRY: Object.freeze({ 3: 8, 4: 20, 5: 90 }),
  }),
  "cyber-vault": Object.freeze({
    SEVEN: Object.freeze({ 3: 36, 4: 180, 5: 900 }),
    BELL: Object.freeze({ 3: 20, 4: 70, 5: 280 }),
    WATERMELON: Object.freeze({ 3: 14, 4: 48, 5: 190 }),
    GRAPES: Object.freeze({ 3: 14, 4: 48, 5: 190 }),
    CHERRY: Object.freeze({ 3: 9, 4: 22, 5: 95 }),
  }),
  "neon-royale": Object.freeze({
    SEVEN: Object.freeze({ 3: 38, 4: 190, 5: 950 }),
    BELL: Object.freeze({ 3: 22, 4: 75, 5: 300 }),
    WATERMELON: Object.freeze({ 3: 15, 4: 50, 5: 200 }),
    GRAPES: Object.freeze({ 3: 15, 4: 50, 5: 200 }),
    CHERRY: Object.freeze({ 3: 10, 4: 24, 5: 100 }),
  }),
  "lounge-vault-777": Object.freeze({
    VAULT: Object.freeze({ 3: 45, 4: 220, 5: 1000 }),
    CROWN: Object.freeze({ 3: 35, 4: 160, 5: 650 }),
    "777": Object.freeze({ 3: 28, 4: 110, 5: 420 }),
    COCKTAIL: Object.freeze({ 3: 22, 4: 80, 5: 300 }),
    DICE: Object.freeze({ 3: 18, 4: 60, 5: 220 }),
    A: Object.freeze({ 3: 14, 4: 45, 5: 150 }),
    K: Object.freeze({ 3: 12, 4: 40, 5: 130 }),
    Q: Object.freeze({ 3: 10, 4: 32, 5: 110 }),
    J: Object.freeze({ 3: 9, 4: 28, 5: 95 }),
    10: Object.freeze({ 3: 8, 4: 24, 5: 80 }),
  }),
});

export function getSlotPaylineCount(gameId) {
  return THEMED_SLOT_MACHINES[gameId]?.paylineCount ?? PAYLINES.length;
}

export function isSlotGameId(gameId) {
  return gameId === "slots" || gameId === "fortune-slots" || Boolean(THEMED_SLOT_MACHINES[gameId]);
}

export function getSlotMachines() {
  return THEMED_SLOT_IDS.map((id) => ({
    ...THEMED_SLOT_MACHINES[id],
    rows: THEMED_SLOT_MACHINES[id].rows ?? ROW_COUNT,
    paylineCount: THEMED_SLOT_MACHINES[id].paylineCount ?? PAYLINES.length,
    weights: { ...THEMED_SLOT_MACHINES[id].weights },
  }));
}

function createReelStrip(weights) {
  return Object.entries(weights).flatMap(([symbol, weight]) => Array(weight).fill(symbol));
}

function symbolProbabilities(weights) {
  const totalWeight = Object.values(weights).reduce((sum, weight) => sum + weight, 0);
  return Object.values(weights).map((weight) => weight / totalWeight);
}

function calculateTheoreticalRtp(weights) {
  const probabilities = symbolProbabilities(weights);
  const tripleProbability = probabilities.reduce((sum, probability) => sum + probability ** 3, 0);
  const lineRtp = probabilities.reduce((sum, probability) => (
    sum
      + probability ** 3 * (1 - probability)
      + 2 * probability ** 4 * (1 - probability)
      + 3 * probability ** 5
  ), 0);
  const paylineRtp = lineRtp;
  const patternBonusRtp = (BONUS_SIZE * 2 * tripleProbability) / PAYLINES.length;
  return paylineRtp + patternBonusRtp;
}

export function getSlotConfiguration() {
  return {
    weights: { ...SYMBOL_WEIGHTS },
    paytable: Object.fromEntries(
      Object.entries(PAYTABLE).map(([symbol, payouts]) => [symbol, { ...payouts }]),
    ),
    columns: SLOT_COUNT,
    rows: ROW_COUNT,
    paylineCount: PAYLINES.length,
    patternBonus: {
      rows: BONUS_SIZE,
      columns: BONUS_SIZE,
      payoutPerMatch: 1,
    },
    currencies: CURRENCY_CONFIG,
    theoreticalRtp: calculateTheoreticalRtp(SYMBOL_WEIGHTS),
    fortuneTheoreticalRtp: calculateTheoreticalRtp(SYMBOL_WEIGHTS)
      + FORTUNE_WHEEL_MULTIPLIERS.reduce((sum, multiplier) => sum + multiplier, 0)
        / FORTUNE_WHEEL_MULTIPLIERS.length / FORTUNE_TRIGGER_OUTCOMES / PAYLINES.length,
    machines: getSlotMachines(),
    catalog: getSlotCatalogEntries(),
  };
}

export function resetSlotWeights() {
  SYMBOL_WEIGHTS = { ...DEFAULT_SYMBOL_WEIGHTS };
  return getSlotConfiguration();
}

export function updateSlotWeights(weights) {
  const symbols = Object.keys(DEFAULT_SYMBOL_WEIGHTS);
  if (
    !weights
    || typeof weights !== "object"
    || Array.isArray(weights)
    || Object.keys(weights).length !== symbols.length
    || symbols.some(
      (symbol) =>
        !Object.hasOwn(weights, symbol)
        || !Number.isSafeInteger(weights[symbol])
        || weights[symbol] < 1
        || weights[symbol] > 100,
    )
  ) {
    throw new TypeError("Provide a whole-number weight from 1 to 100 for every slot symbol.");
  }

  SYMBOL_WEIGHTS = Object.fromEntries(symbols.map((symbol) => [symbol, weights[symbol]]));
  return getSlotConfiguration();
}

function pickSymbol(strip, nextRandomInt) {
  return strip[nextRandomInt(strip.length)];
}

function createGrid(strip, rows, columns, nextRandomInt) {
  return Array.from({ length: rows }, () => (
    Array.from({ length: columns }, () => pickSymbol(strip, nextRandomInt))
  ));
}

function gridToColumnReels(grid, rows = grid.length, columns = SLOT_COUNT) {
  return Array.from({ length: columns }, (_, column) => (
    Array.from({ length: rows }, (_, row) => grid[row][column])
  ));
}

/**
 * Unified left-to-right payline evaluator used across all slot families:
 * Classic 5×3 (10 lines), Themed 5×3 (10/15/20 lines), and Variance 5×4 (25/30/40 lines).
 */
export function evaluateGridPaylines({
  grid,
  lineBet,
  paylines,
  paytable,
  wildSymbol = "WILD",
  scatterSymbol = "SCATTER",
  defaultWildTarget = "SEVEN",
  crownSymbol = "SEVEN",
  crownBoost = 1,
  wildMultiplier = 1,
  lineMultiplier = 1,
}) {
  const wins = [];
  let payout = 0;

  paylines.forEach((line, index) => {
    let targetSymbol = null;
    for (let col = 0; col < SLOT_COUNT; col += 1) {
      const cell = grid[line[col]][col];
      if (scatterSymbol && cell === scatterSymbol) {
        if (col < 3) return;
        break;
      }
      if (cell !== wildSymbol) {
        targetSymbol = cell;
        break;
      }
    }
    if (!targetSymbol) {
      targetSymbol = defaultWildTarget;
    }
    if (scatterSymbol && targetSymbol === scatterSymbol) return;

    let matchingCount = 0;
    let hasWild = false;
    while (matchingCount < SLOT_COUNT) {
      const cell = grid[line[matchingCount]][matchingCount];
      if (cell === targetSymbol || cell === wildSymbol) {
        if (cell === wildSymbol) hasWild = true;
        matchingCount += 1;
      } else {
        break;
      }
    }

    if (matchingCount < 3) return;
    const tableEntry = paytable[targetSymbol];
    if (!tableEntry) return;
    const baseMultiplier = tableEntry[matchingCount] ?? 0;
    if (baseMultiplier <= 0) return;

    const effectiveCrownBoost = targetSymbol === crownSymbol ? crownBoost : 1;
    const effectiveWildBoost = hasWild && wildMultiplier > 1 ? wildMultiplier : 1;
    const multiplier = baseMultiplier * effectiveCrownBoost * effectiveWildBoost * lineMultiplier;
    const linePayout = multiplier * lineBet;
    payout += linePayout;
    wins.push({
      line: index + 1,
      symbol: targetSymbol,
      symbols: matchingCount,
      multiplier,
      payout: linePayout,
      rows: [...line],
    });
  });

  return { wins, payout };
}

function evaluatePatternBonus(grid, lineBet, bonusMultiplier = 1) {
  const matches = [];

  for (let row = 0; row < BONUS_SIZE; row += 1) {
    if (grid[row].every((symbol) => symbol === grid[row][0])) {
      matches.push(`row-${row + 1}`);
    }
  }
  for (let column = 0; column < BONUS_SIZE; column += 1) {
    const symbol = grid[0][column];
    if (grid.every((row) => row[column] === symbol)) {
      matches.push(`column-${column + 1}`);
    }
  }

  return { matches, payout: matches.length * lineBet * bonusMultiplier };
}

function rollJackpotTier(lineBet, nextRandomInt) {
  if (nextRandomInt(90) === 0) {
    return { tier: "GRAND", multiplier: 100, payout: 100 * lineBet };
  }
  if (nextRandomInt(45) === 0) {
    return { tier: "MAJOR", multiplier: 40, payout: 40 * lineBet };
  }
  if (nextRandomInt(18) === 0) {
    return { tier: "MINI", multiplier: 15, payout: 15 * lineBet };
  }
  return { tier: null, multiplier: 0, payout: 0 };
}

function normalizeFrozenWildMatrix(matrix) {
  return Array.from({ length: SLOT_COUNT }, (_, c) =>
    Array.from({ length: ROW_COUNT }, (_, r) => Boolean(matrix?.[c]?.[r])),
  );
}

export function spinReels(lineBet, nextRandomInt = randomInt) {
  if (!Number.isSafeInteger(lineBet) || lineBet < 1) {
    throw new RangeError("Slot line bet must be a positive whole number.");
  }

  const strip = createReelStrip(SYMBOL_WEIGHTS);
  const grid = createGrid(strip, ROW_COUNT, SLOT_COUNT, nextRandomInt);
  const bonusGrid = createGrid(strip, BONUS_SIZE, BONUS_SIZE, nextRandomInt);
  const paylines = evaluateGridPaylines({
    grid,
    lineBet,
    paylines: PAYLINES,
    paytable: PAYTABLE,
  });
  const patternBonus = evaluatePatternBonus(bonusGrid, lineBet);
  const payout = paylines.payout + patternBonus.payout;
  const messages = [];

  if (paylines.wins.length) {
    messages.push(
      `Payline${paylines.wins.length === 1 ? "" : "s"} ${paylines.wins.map((win) => win.line).join(", ")} paid ${paylines.payout} credits.`,
    );
  }
  if (patternBonus.matches.length) {
    messages.push(
      `Pattern bonus (${patternBonus.matches.join(", ")}): ${patternBonus.payout} credits.`,
    );
  }

  return {
    payout,
    result: {
      reels: gridToColumnReels(grid, ROW_COUNT, SLOT_COUNT),
      paylines: paylines.wins,
      linePayout: paylines.payout,
      bonusGrid,
      bonusLines: patternBonus.matches,
      bonusPayout: patternBonus.payout,
      message: messages.join(" ") || "No lines matched. Try another round whenever you like.",
    },
  };
}

export function spinFortuneReels(lineBet, nextRandomInt = randomInt) {
  const spin = spinReels(lineBet, nextRandomInt);
  const triggered = nextRandomInt(FORTUNE_TRIGGER_OUTCOMES) === 0;
  const index = triggered ? nextRandomInt(FORTUNE_WHEEL_MULTIPLIERS.length) : null;
  const multiplier = index === null ? 0 : FORTUNE_WHEEL_MULTIPLIERS[index];
  const payout = multiplier * lineBet;
  return {
    payout: spin.payout + payout,
    result: {
      ...spin.result,
      fortuneWheel: { triggered, index, multiplier, payout },
      message: triggered
        ? `${spin.result.paylines.length || spin.result.bonusLines.length ? spin.result.message : "No paylines or pattern bonus matched."} Fortune Wheel: ${multiplier}× line bet pays ${payout} credits.`
        : spin.result.message,
    },
  };
}

function spinTenochtitlanMachine(
  machine,
  lineBet,
  { streak = 0, useFreeSpin = false, machineState = null } = {},
  nextRandomInt = randomInt,
) {
  const prevFrozen = normalizeFrozenWildMatrix(machineState?.frozenWilds);
  const strip = createReelStrip(machine.weights);
  const grid = createGrid(strip, ROW_COUNT, SLOT_COUNT, nextRandomInt);

  // Enforce server-authoritative Frozen Wilds (column-major prevFrozen[c][r] -> grid[r][c])
  for (let c = 0; c < SLOT_COUNT; c += 1) {
    for (let r = 0; r < ROW_COUNT; r += 1) {
      if (prevFrozen[c][r]) {
        grid[r][c] = "wild";
      }
    }
  }

  const freeSpinMult = useFreeSpin ? (machine.freeSpinMultiplier ?? 3) : 1;
  const paylines = evaluateGridPaylines({
    grid,
    lineBet,
    paylines: PAYLINES_20,
    paytable: TENOCHTITLAN_PAYTABLE,
    wildSymbol: "wild",
    scatterSymbol: "scatter",
    defaultWildTarget: "wild",
    crownSymbol: "montezuma",
    crownBoost: 1,
    wildMultiplier: 1,
    lineMultiplier: freeSpinMult,
  });

  let scatterCount = 0;
  for (let r = 0; r < ROW_COUNT; r += 1) {
    for (let c = 0; c < SLOT_COUNT; c += 1) {
      if (grid[r][c] === "scatter") scatterCount += 1;
    }
  }

  let scatterPayout = 0;
  let freeSpinsAwarded = 0;
  if (scatterCount >= (machine.freeSpinsTrigger ?? 3)) {
    freeSpinsAwarded = machine.freeSpinsAward ?? 8;
    const baseScatter = TENOCHTITLAN_PAYTABLE.scatter[Math.min(scatterCount, 5)] ?? 0;
    scatterPayout = baseScatter * lineBet * freeSpinMult;
  }

  // Newly landed natural wilds freeze for next spin only; previously frozen wilds thaw
  const nextFrozenWilds = Array.from({ length: SLOT_COUNT }, (_, c) =>
    Array.from({ length: ROW_COUNT }, (_, r) => !prevFrozen[c][r] && grid[r][c] === "wild"),
  );

  const jackpot = rollJackpotTier(lineBet, nextRandomInt);
  const cleanStreak = Number.isInteger(streak) && streak > 0 ? streak : 0;
  const heatMultiplier = cleanStreak >= 4 ? 3 : cleanStreak >= 2 ? 2 : 1;
  const baseWin = paylines.payout + scatterPayout;
  const heatBonusPayout = baseWin > 0 && heatMultiplier > 1
    ? Math.round(baseWin * (heatMultiplier - 1) * 0.25)
    : 0;

  const totalPayout = baseWin + heatBonusPayout + jackpot.payout;
  const messages = [];
  if (jackpot.tier) {
    messages.push(`${jackpot.tier} JACKPOT! +${jackpot.payout} credits.`);
  }
  if (freeSpinsAwarded > 0) {
    messages.push(`SUN STONE! +${freeSpinsAwarded} Solar Free Spins (3×) unlocked! Scatter paid ${scatterPayout} credits.`);
  }
  if (paylines.wins.length) {
    messages.push(
      `${paylines.wins.length} Aztec line${paylines.wins.length === 1 ? "" : "s"} paid ${paylines.payout} credits${freeSpinMult > 1 ? ` (${freeSpinMult}× Solar)` : ""}.`,
    );
  }
  if (heatBonusPayout > 0) {
    messages.push(`${heatMultiplier}× Hot Streak Combo: +${heatBonusPayout} credits!`);
  }
  const newlyFrozenCount = nextFrozenWilds.flat().filter(Boolean).length;
  if (newlyFrozenCount > 0) {
    messages.push(`${newlyFrozenCount} Quetzalcoatl Wild${newlyFrozenCount === 1 ? "" : "s"} frozen for next spin!`);
  }

  const primaryReels = gridToColumnReels(grid, ROW_COUNT, SLOT_COUNT);

  return {
    payout: totalPayout,
    result: {
      machine: machine.id,
      theme: machine.theme,
      machineName: machine.name,
      rows: ROW_COUNT,
      paylineCount: PAYLINES_20.length,
      reels: primaryReels,
      initialReels: primaryReels,
      expandedWildCols: [],
      paylines: paylines.wins,
      linePayout: paylines.payout,
      bonusGrid: [],
      bonusLines: [],
      bonusPayout: 0,
      scatterCount,
      scatterPayout,
      heatMultiplier,
      heatBonusPayout,
      freeSpinMultiplier: freeSpinMult,
      frozenWilds: prevFrozen,
      nextFrozenWilds,
      feverRespin: { triggered: false, payout: 0, paylines: [], reels: null },
      jackpot,
      freeSpinsAwarded,
      fortuneWheel: { triggered: false, index: null, multiplier: 0, payout: 0 },
      message: messages.join(" ") || (useFreeSpin ? "Solar Spins continue…" : "Spin to awaken the Sun Stone!"),
    },
  };
}

function spinVarianceMachine(machine, lineBet, { fortune = false, streak = 0 }, nextRandomInt) {
  const rows = machine.rows ?? 4;
  const paylineCount = machine.paylineCount ?? 40;
  const totalBet = lineBet * paylineCount;
  const strip = createReelStrip(machine.weights);
  const grid = createGrid(strip, rows, SLOT_COUNT, nextRandomInt);

  const isLoungeVault = machine.id === "lounge-vault-777";
  const nonWildFallback = isLoungeVault ? "10" : "CHERRY";

  // Restrict WILD to middle reels (2, 3, 4 -> indices 1, 2, 3) and expand stacked wild columns when triggered
  const expandedWildCols = [];
  for (let c = 0; c < SLOT_COUNT; c += 1) {
    const allowedWild = (machine.stackedWildCols ?? [1, 2, 3]).includes(c);
    let hasWild = false;
    for (let r = 0; r < rows; r += 1) {
      if (grid[r][c] === "WILD") {
        if (!allowedWild) {
          grid[r][c] = nonWildFallback;
        } else {
          hasWild = true;
        }
      }
    }
    if (hasWild && allowedWild) {
      expandedWildCols.push(c);
      for (let r = 0; r < rows; r += 1) {
        if (grid[r][c] !== "SCATTER") grid[r][c] = "WILD";
      }
    }
  }

  const paytable = VARIANCE_PAYTABLES[machine.id] ?? VARIANCE_PAYTABLES["roaring-forties"];
  const paylines = evaluateGridPaylines({
    grid,
    lineBet,
    paylines: PAYLINES_5X4.slice(0, paylineCount),
    paytable,
    defaultWildTarget: paytable.VAULT ? "VAULT" : "SEVEN",
  });

  let scatterCount = 0;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < SLOT_COUNT; c += 1) {
      if (grid[r][c] === "SCATTER") scatterCount += 1;
    }
  }

  let scatterPayout = 0;
  if (scatterCount >= 5) scatterPayout = totalBet * 500;
  else if (scatterCount === 4) scatterPayout = totalBet * 20;
  else if (scatterCount === 3) scatterPayout = totalBet * 3;

  // Solar Bonus (up to 10x) / Vault Hack (up to 12x) / Midnight Wilds VIP Host multiplier on wins
  let varianceMultiplier = 1;
  if (machine.maxFeatureMultiplier > 1 && paylines.payout > 0) {
    const triggerMult = isLoungeVault
      ? (expandedWildCols.length > 0 || nextRandomInt(3) === 0)
      : nextRandomInt(4) === 0;
    if (triggerMult) {
      const tiers = machine.id === "cyber-vault" ? [2, 3, 5, 8, 12] : [2, 3, 5, 10];
      varianceMultiplier = tiers[nextRandomInt(tiers.length)];
    }
  }
  const boostedLinePayout = paylines.payout * varianceMultiplier;

  const wheelOdds = machine.wheelOdds > 0
    ? (fortune ? Math.max(8, Math.floor(machine.wheelOdds * 0.75)) : machine.wheelOdds)
    : 0;
  const triggered = wheelOdds > 0 ? nextRandomInt(wheelOdds) === 0 : false;
  const index = triggered ? nextRandomInt(FORTUNE_WHEEL_MULTIPLIERS.length) : null;
  const wheelMultiplier = index === null ? 0 : FORTUNE_WHEEL_MULTIPLIERS[index];
  const wheelPayout = wheelMultiplier * lineBet * 4;

  const jackpot = rollJackpotTier(lineBet, nextRandomInt);

  const cleanStreak = Number.isInteger(streak) && streak > 0 ? streak : 0;
  const heatMultiplier = cleanStreak >= 4 ? 3 : cleanStreak >= 2 ? 2 : 1;
  const baseLineAndScatter = boostedLinePayout + scatterPayout;
  const heatBonusPayout = baseLineAndScatter > 0 && heatMultiplier > 1
    ? Math.round(baseLineAndScatter * (heatMultiplier - 1) * 0.25)
    : 0;

  let freeSpinsAwarded = 0;
  if (isLoungeVault) {
    if (scatterCount >= 4) freeSpinsAwarded = 5;
    else if (scatterCount === 3) freeSpinsAwarded = 3;
    else if (jackpot.tier || paylines.wins.length >= 6) freeSpinsAwarded = 2;
  } else if (scatterCount >= 3 || jackpot.tier || paylines.wins.length >= 6) {
    freeSpinsAwarded = 2;
  }

  const totalPayout = baseLineAndScatter + heatBonusPayout + wheelPayout + jackpot.payout;
  const vipHostState = jackpot.tier
    ? "jackpot"
    : totalPayout >= lineBet * 15 || varianceMultiplier >= 5
      ? "bigwin"
      : totalPayout > 0
        ? "win"
        : "idle";
  const messages = [];
  if (expandedWildCols.length > 0) {
    messages.push(
      isLoungeVault
        ? `Midnight Wilds expanded on reel${expandedWildCols.length > 1 ? "s" : ""} ${expandedWildCols.map((c) => c + 1).join(", ")}.`
        : `Stacked WILD covered reel${expandedWildCols.length > 1 ? "s" : ""} ${expandedWildCols.map((c) => c + 1).join(", ")}.`,
    );
  }
  if (paylines.wins.length) {
    const multLabel = isLoungeVault ? `${varianceMultiplier}× Midnight Wilds` : `${varianceMultiplier}× Bonus`;
    messages.push(`${paylines.wins.length} winning line${paylines.wins.length === 1 ? "" : "s"} paid ${boostedLinePayout} credits${varianceMultiplier > 1 ? ` (${multLabel})` : ""}.`);
  }
  if (scatterPayout > 0) {
    messages.push(`${scatterCount}× ${isLoungeVault ? "Royal Scatter" : "Golden Scatter"} paid ${scatterPayout} credits.`);
  }
  if (jackpot.tier) {
    messages.push(`${jackpot.tier} JACKPOT! +${jackpot.payout} credits.`);
  }
  if (freeSpinsAwarded > 0) {
    messages.push(
      isLoungeVault
        ? `+${freeSpinsAwarded} Royal Cocktail Spins unlocked!`
        : `+${freeSpinsAwarded} Free Bonus Spins unlocked!`,
    );
  }

  const primaryReels = gridToColumnReels(grid, rows, SLOT_COUNT);

  return {
    payout: totalPayout,
    result: {
      machine: machine.id,
      theme: machine.theme,
      machineName: machine.name,
      isVariance: true,
      rows,
      paylineCount,
      reels: primaryReels,
      initialReels: primaryReels,
      expandedWildCols,
      varianceMultiplier,
      hostMultiplier: varianceMultiplier,
      vipHostState,
      paylines: paylines.wins,
      linePayout: boostedLinePayout,
      bonusGrid: [],
      bonusLines: [],
      bonusPayout: 0,
      scatterCount,
      scatterPayout,
      heatMultiplier,
      heatBonusPayout,
      feverRespin: { triggered: false, payout: 0, paylines: [], reels: null },
      jackpot,
      freeSpinsAwarded,
      fortuneWheel: { triggered, index, multiplier: wheelMultiplier, payout: wheelPayout },
      message: messages.join(" ") || (isLoungeVault ? "GOOD LUCK · Unlock Royal Cocktail Spins & Midnight Wilds!" : "GOOD LUCK · Spin again to trigger Stacked WILDs!"),
    },
  };
}

export function spinThemedSlotMachine(
  machineId,
  lineBet,
  { fortune = false, streak = 0, useFreeSpin = false, machineState = null } = {},
  nextRandomInt = randomInt,
) {
  if (!Number.isSafeInteger(lineBet) || lineBet < 1) {
    throw new RangeError("Slot line bet must be a positive whole number.");
  }
  const machine = THEMED_SLOT_MACHINES[machineId];
  if (!machine) {
    throw new Error("Unsupported slot machine.");
  }
  if (machine.id === "tenochtitlan-sun-stone") {
    return spinTenochtitlanMachine(
      machine,
      lineBet,
      { streak, useFreeSpin, machineState },
      nextRandomInt,
    );
  }
  if (machine.isVariance) {
    return spinVarianceMachine(machine, lineBet, { fortune, streak }, nextRandomInt);
  }

  const strip = createReelStrip(machine.weights);
  const grid = createGrid(strip, ROW_COUNT, SLOT_COUNT, nextRandomInt);
  const expandedWildCols = [];
  if (Array.isArray(machine.stackedWildCols) && machine.stackedWildCols.length > 0) {
    for (let c = 0; c < SLOT_COUNT; c += 1) {
      if (!machine.stackedWildCols.includes(c)) continue;
      const hasWild = Array.from({ length: ROW_COUNT }, (_, r) => grid[r][c] === "WILD").some(Boolean);
      if (hasWild) {
        expandedWildCols.push(c);
        for (let r = 0; r < ROW_COUNT; r += 1) {
          if (grid[r][c] !== "SCATTER") grid[r][c] = "WILD";
        }
      }
    }
  }

  let activeGrid = grid;
  const bonusGrid = createGrid(strip, BONUS_SIZE, BONUS_SIZE, nextRandomInt);
  const paylineCount = machine.paylineCount ?? PAYLINES.length;
  const activeLines = PAYLINES_15.slice(0, paylineCount);
  const wildMultiplier = machine.id === "jungle-slots" ? 2 : 1;
  let paylines = evaluateGridPaylines({
    grid,
    lineBet,
    paylines: activeLines,
    paytable: THEMED_PAYTABLE,
    crownBoost: machine.crownBoost,
    wildMultiplier,
  });
  const patternBonus = evaluatePatternBonus(bonusGrid, lineBet, machine.bonusMultiplier);

  // Fever Lock & Re-spin when first two columns tease a high symbol without a line hit
  let feverRespin = { triggered: false, payout: 0, paylines: [], reels: null };
  if (
    paylines.wins.length === 0
    && (grid[1][0] === grid[1][1] || grid[0][0] === grid[0][1])
    && nextRandomInt(3) === 0
  ) {
    const respinGrid = grid.map((row) => [...row]);
    for (let r = 0; r < ROW_COUNT; r += 1) {
      for (let c = 2; c < SLOT_COUNT; c += 1) {
        respinGrid[r][c] = pickSymbol(strip, nextRandomInt);
      }
    }
    if (nextRandomInt(2) === 0) {
      const targetRow = grid[1][0] === grid[1][1] ? 1 : 0;
      respinGrid[targetRow][2] = respinGrid[targetRow][0];
    }
    if (Array.isArray(machine.stackedWildCols) && machine.stackedWildCols.length > 0) {
      expandedWildCols.length = 0;
      for (let c = 0; c < SLOT_COUNT; c += 1) {
        if (!machine.stackedWildCols.includes(c)) continue;
        const hasWild = Array.from({ length: ROW_COUNT }, (_, r) => respinGrid[r][c] === "WILD").some(Boolean);
        if (hasWild) {
          expandedWildCols.push(c);
          for (let r = 0; r < ROW_COUNT; r += 1) {
            if (respinGrid[r][c] !== "SCATTER") respinGrid[r][c] = "WILD";
          }
        }
      }
    }
    const respinEval = evaluateGridPaylines({
      grid: respinGrid,
      lineBet,
      paylines: activeLines,
      paytable: THEMED_PAYTABLE,
      crownBoost: machine.crownBoost,
      wildMultiplier,
    });
    feverRespin = {
      triggered: true,
      payout: respinEval.payout,
      paylines: respinEval.wins,
      reels: gridToColumnReels(respinGrid, ROW_COUNT, SLOT_COUNT),
    };
    paylines = respinEval;
    activeGrid = respinGrid;
  }

  let scatterCount = 0;
  let scatterPayout = 0;
  if (machine.scatterSymbol) {
    for (let r = 0; r < ROW_COUNT; r += 1) {
      for (let c = 0; c < SLOT_COUNT; c += 1) {
        if (activeGrid[r][c] === machine.scatterSymbol) scatterCount += 1;
      }
    }
    if (machine.scatterSymbol === "SCATTER") {
      if (scatterCount >= 5) scatterPayout = lineBet * 25;
      else if (scatterCount === 4) scatterPayout = lineBet * 10;
      else if (scatterCount === 3) scatterPayout = lineBet * 3;
    } else if (scatterCount >= 3) {
      scatterPayout = lineBet * 3;
    }
  }

  const wheelOdds = fortune ? Math.max(8, Math.floor(machine.wheelOdds * 0.75)) : machine.wheelOdds;
  const triggered = wheelOdds > 0 ? nextRandomInt(wheelOdds) === 0 : false;
  const index = triggered ? nextRandomInt(FORTUNE_WHEEL_MULTIPLIERS.length) : null;
  const wheelMultiplier = index === null ? 0 : FORTUNE_WHEEL_MULTIPLIERS[index];
  const wheelPayout = wheelMultiplier * lineBet;

  const jackpot = rollJackpotTier(lineBet, nextRandomInt);

  const cleanStreak = Number.isInteger(streak) && streak > 0 ? streak : 0;
  const heatMultiplier = cleanStreak >= 4 ? 3 : cleanStreak >= 2 ? 2 : 1;
  const baseLineAndBonus = paylines.payout + patternBonus.payout + scatterPayout;
  const heatBonusPayout = baseLineAndBonus > 0 && heatMultiplier > 1
    ? baseLineAndBonus * (heatMultiplier - 1)
    : 0;

  let freeSpinsAwarded = 0;
  if (
    jackpot.tier
    || wheelMultiplier >= 5
    || paylines.wins.length >= 3
    || (machine.scatterSymbol === "SCATTER" && scatterCount >= 3)
  ) {
    freeSpinsAwarded = 2;
  } else if (feverRespin.triggered && paylines.wins.length >= 1) {
    freeSpinsAwarded = 1;
  }

  const totalPayout = baseLineAndBonus + heatBonusPayout + wheelPayout + jackpot.payout;
  const messages = [];

  if (jackpot.tier) {
    messages.push(`${jackpot.tier} JACKPOT! +${jackpot.payout} credits!`);
  }
  if (expandedWildCols.length > 0) {
    messages.push(`Stacked WILD covered reel${expandedWildCols.length > 1 ? "s" : ""} ${expandedWildCols.map((c) => c + 1).join(", ")}.`);
  }
  if (feverRespin.triggered) {
    messages.push(`Fever Lock Respin!`);
  }
  if (paylines.wins.length) {
    messages.push(
      `Payline${paylines.wins.length === 1 ? "" : "s"} ${paylines.wins.map((win) => win.line).join(", ")} paid ${paylines.payout} credits.`,
    );
  }
  if (patternBonus.matches.length) {
    messages.push(
      `${machine.bonusMultiplier > 1 ? "Relic 2× " : ""}Pattern bonus (${patternBonus.matches.join(", ")}): ${patternBonus.payout} credits.`,
    );
  }
  if (scatterPayout > 0) {
    const scatterLabel = machine.scatterSymbol === "SCATTER" ? "Scatter" : "Scatter chest";
    messages.push(`${scatterLabel} (${scatterCount} symbols): +${scatterPayout} credits.`);
  }
  if (heatBonusPayout > 0) {
    messages.push(`${heatMultiplier}× Hot Streak Combo: +${heatBonusPayout} credits!`);
  }
  if (triggered) {
    messages.push(`Bonus Wheel ${wheelMultiplier}× line bet: +${wheelPayout} credits.`);
  }
  if (freeSpinsAwarded > 0) {
    messages.push(`+${freeSpinsAwarded} Free Bonus Spin${freeSpinsAwarded === 1 ? "" : "s"} unlocked!`);
  }

  const primaryReels = gridToColumnReels(grid, ROW_COUNT, SLOT_COUNT);

  return {
    payout: totalPayout,
    result: {
      machine: machine.id,
      theme: machine.theme,
      machineName: machine.name,
      paylineCount,
      reels: feverRespin.triggered && feverRespin.reels ? feverRespin.reels : primaryReels,
      initialReels: primaryReels,
      expandedWildCols,
      paylines: paylines.wins,
      linePayout: paylines.payout,
      bonusGrid,
      bonusLines: patternBonus.matches,
      bonusPayout: patternBonus.payout,
      scatterCount,
      scatterPayout,
      heatMultiplier,
      heatBonusPayout,
      feverRespin,
      jackpot,
      freeSpinsAwarded,
      fortuneWheel: { triggered, index, multiplier: wheelMultiplier, payout: wheelPayout },
      message: messages.join(" ") || "No lines matched. Spin again to spark a Hot Streak!",
    },
  };
}
