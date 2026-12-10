import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { readFile } from "node:fs/promises";
import {
  commandScope,
  hashInstantGameCommand,
} from "./application/game-idempotency.js";
import {
  hashPassword,
  normalizeEmail,
  validateCredentials,
  verifyPassword,
} from "./auth.js";
import {
  doubleDownBlackjack,
  hitBlackjack,
  publicBlackjackState,
  splitBlackjack,
  startBlackjack,
  standBlackjack,
} from "./blackjack.js";
import { playGame } from "./games.js";
import {
  assertGamePlayable,
  createDeal,
  createSupportTicket,
  getAdminConfig,
  getPublicLobbyConfig,
  reviewSupportTicket,
  setGameDisabled,
  setMaintenanceMode,
  setRuntimeMode,
  setWarningBanner,
  toggleDeal,
} from "./operator-controls.js";
import {
  CURRENCY_CONFIG,
  THEMED_SLOT_IDS,
  formatRewardMoney,
  getSlotConfiguration,
  getSlotPaylineCount,
  isSlotGameId,
  normalizeCurrency,
  updateSlotWeights,
} from "./rng/slots.js";
import { sessionStore } from "./session-store.js";
import {
  drawVideoPoker,
  publicVideoPokerState,
  startVideoPoker,
} from "./video-poker.js";
import {
  BACCARAT_CHOICES,
  CRAPS_CHOICES,
  ROULETTE_OUTSIDE_CHOICES,
  THREECARD_CHOICES,
  normalizeRouletteChoices,
} from "./table-games.js";

const SESSION_COOKIE = "lucky_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;
const STARTING_BALANCE = 1000;
const MAX_BET = 100;
const RATE_WINDOW_MS = 10_000;
const RATE_LIMIT = 20;
const rateLimits = new Map();
const slotHeatByScope = new Map();
const loginAttempts = new Map();
const DAILY_REWARD = 100;
let activeSocketCount = 0;
const ACHIEVEMENTS = {
  "first-game": { title: "First Play", description: "Play your first game." },
  "ten-games": { title: "Game Explorer", description: "Complete 10 games." },
  "first-win": { title: "First Win", description: "Win a game." },
  "game-explorer": {
    title: "Try Three",
    description: "Play three different games.",
  },
  "pattern-finder": {
    title: "Pattern Finder",
    description: "Complete a row or column in the Slots bonus puzzle.",
  },
};
const staticFiles = new Map([
  ["/favicon.ico", ["../public/favicon.svg", "image/svg+xml"]],
  ["/favicon.svg", ["../public/favicon.svg", "image/svg+xml"]],
  ["/manifest.json", ["../public/manifest.json", "application/manifest+json"]],
  ["/", ["../public/index.html", "text/html; charset=utf-8"]],
  ["/styles.css", ["../public/styles.css", "text/css; charset=utf-8"]],
  ["/app.js", ["../public/app.js", "text/javascript; charset=utf-8"]],
  [
    "/soundtracks.js",
    ["../public/soundtracks.js", "text/javascript; charset=utf-8"],
  ],
  [
    "/lobby-ambience.js",
    ["../public/lobby-ambience.js", "text/javascript; charset=utf-8"],
  ],
  ["/i18n.js", ["../public/i18n.js", "text/javascript; charset=utf-8"]],
  ["/shared-nav.css", ["../public/shared-nav.css", "text/css; charset=utf-8"]],
  ["/lounge-theme.css", ["../public/lounge-theme.css", "text/css; charset=utf-8"]],
  ["/lounge-shell.js", ["../public/lounge-shell.js", "text/javascript; charset=utf-8"]],
  ["/loading.css", ["../public/loading.css", "text/css; charset=utf-8"]],
  [
    "/assets/casino-entrance.jpg",
    ["../public/assets/casino-entrance.jpg", "image/jpeg"],
  ],
  [
    "/src/assets/images/lounge_hero_artwork_1796376654223.jpg",
    ["../src/assets/images/lounge_hero_artwork_1796376654223.jpg", "image/jpeg"],
  ],
  [
    "/src/assets/images/vip_welcome_vault_1796670832507.jpg",
    ["../src/assets/images/vip_welcome_vault_1796670832507.jpg", "image/jpeg"],
  ],
  [
    "/src/assets/images/emerald_vip_table_1796670831843.jpg",
    ["../src/assets/images/emerald_vip_table_1796670831843.jpg", "image/jpeg"],
  ],
  [
    "/src/assets/images/art_slots_cabinet_1796376653017.jpg",
    ["../src/assets/images/art_slots_cabinet_1796376653017.jpg", "image/jpeg"],
  ],
  [
    "/src/assets/images/art_blackjack_felt_1796376654523.jpg",
    ["../src/assets/images/art_blackjack_felt_1796376654523.jpg", "image/jpeg"],
  ],
  [
    "/src/assets/images/art_roulette_wheel_1796376655135.jpg",
    ["../src/assets/images/art_roulette_wheel_1796376655135.jpg", "image/jpeg"],
  ],
  [
    "/src/assets/images/art_poker_hand_1796376654691.jpg",
    ["../src/assets/images/art_poker_hand_1796376654691.jpg", "image/jpeg"],
  ],
  [
    "/src/assets/images/art_relic_artifacts_1796376655513.jpg",
    ["../src/assets/images/art_relic_artifacts_1796376655513.jpg", "image/jpeg"],
  ],
  [
    "/src/assets/images/slot_machine_cosmic_1796377263400.jpg",
    ["../src/assets/images/slot_machine_cosmic_1796377263400.jpg", "image/jpeg"],
  ],
  [
    "/src/assets/images/slot_machine_pharaoh_1796377265325.jpg",
    ["../src/assets/images/slot_machine_pharaoh_1796377265325.jpg", "image/jpeg"],
  ],
  [
    "/src/assets/images/slot_machine_dragon_1796377264602.jpg",
    ["../src/assets/images/slot_machine_dragon_1796377264602.jpg", "image/jpeg"],
  ],
  [
    "/src/assets/images/slot_machine_cyber_1796377270648.jpg",
    ["../src/assets/images/slot_machine_cyber_1796377270648.jpg", "image/jpeg"],
  ],
  [
    "/src/assets/images/slot_machine_pirate_1796377265321.jpg",
    ["../src/assets/images/slot_machine_pirate_1796377265321.jpg", "image/jpeg"],
  ],
  [
    "/src/assets/images/slot_machine_western_1796377265438.jpg",
    ["../src/assets/images/slot_machine_western_1796377265438.jpg", "image/jpeg"],
  ],
  [
    "/src/assets/images/slot_cabinet_roaring_1796834631091.jpg",
    ["../src/assets/images/slot_cabinet_roaring_1796834631091.jpg", "image/jpeg"],
  ],
  [
    "/src/assets/images/slot_cabinet_aztec_1796834631869.jpg",
    ["../src/assets/images/slot_cabinet_aztec_1796834631869.jpg", "image/jpeg"],
  ],
  [
    "/src/assets/images/slot_cabinet_cybervault_1796834632084.jpg",
    ["../src/assets/images/slot_cabinet_cybervault_1796834632084.jpg", "image/jpeg"],
  ],
  [
    "/src/assets/images/slot_cabinet_lucky_1796861336324.jpg",
    ["../src/assets/images/slot_cabinet_lucky_1796861336324.jpg", "image/jpeg"],
  ],
  [
    "/src/assets/images/slots_lobby_banner_1796861337586.jpg",
    ["../src/assets/images/slots_lobby_banner_1796861337586.jpg", "image/jpeg"],
  ],
  [
    "/src/assets/images/slot_backdrop_roaring_1796861337531.jpg",
    ["../src/assets/images/slot_backdrop_roaring_1796861337531.jpg", "image/jpeg"],
  ],
  [
    "/src/assets/images/slot_backdrop_aztec_1796861336716.jpg",
    ["../src/assets/images/slot_backdrop_aztec_1796861336716.jpg", "image/jpeg"],
  ],
  [
    "/src/assets/images/slot_backdrop_pirate_1796861337113.jpg",
    ["../src/assets/images/slot_backdrop_pirate_1796861337113.jpg", "image/jpeg"],
  ],
  [
    "/src/assets/images/slot_backdrop_pharaoh_1796861338744.jpg",
    ["../src/assets/images/slot_backdrop_pharaoh_1796861338744.jpg", "image/jpeg"],
  ],
  ["/welcome", ["../public/welcome.html", "text/html; charset=utf-8"]],
  ["/welcome/", ["../public/welcome.html", "text/html; charset=utf-8"]],
  ["/join", ["../public/welcome.html", "text/html; charset=utf-8"]],
  ["/join/", ["../public/welcome.html", "text/html; charset=utf-8"]],
  ["/welcome.css", ["../public/welcome.css", "text/css; charset=utf-8"]],
  ["/welcome.js", ["../public/welcome.js", "text/javascript; charset=utf-8"]],

  ["/arcade", ["../public/slots-club.html", "text/html; charset=utf-8"]],
  ["/arcade/", ["../public/slots-club.html", "text/html; charset=utf-8"]],
  ["/slots", ["../public/slots-club.html", "text/html; charset=utf-8"]],
  ["/slots/", ["../public/slots-club.html", "text/html; charset=utf-8"]],
  ["/slots-lobby", ["../public/slots-club.html", "text/html; charset=utf-8"]],
  ["/slots-lobby/", ["../public/slots-club.html", "text/html; charset=utf-8"]],
  ["/slots-sfx.js", ["../public/slots-sfx.js", "text/javascript; charset=utf-8"]],
  ["/slots-club", ["../public/slots-club.html", "text/html; charset=utf-8"]],
  ["/slots-club/", ["../public/slots-club.html", "text/html; charset=utf-8"]],
  ["/slots-club.css", ["../public/slots-club.css", "text/css; charset=utf-8"]],
  ["/slots-club.js", ["../public/slots-club.js", "text/javascript; charset=utf-8"]],
  ["/games/cosmic-slots.html", ["../public/slots-club.html", "text/html; charset=utf-8"]],
  ["/games/multi-theme-slots.html", ["../public/slots-club.html", "text/html; charset=utf-8"]],
  ["/admin", ["../public/admin.html", "text/html; charset=utf-8"]],
  ["/admin/", ["../public/admin.html", "text/html; charset=utf-8"]],
  ["/admin.css", ["../public/admin.css", "text/css; charset=utf-8"]],
  ["/admin.js", ["../public/admin.js", "text/javascript; charset=utf-8"]],
  ["/login", ["../public/login.html", "text/html; charset=utf-8"]],
  ["/login/", ["../public/login.html", "text/html; charset=utf-8"]],
  ["/account", ["../public/login.html", "text/html; charset=utf-8"]],
  ["/account/", ["../public/login.html", "text/html; charset=utf-8"]],
  ["/login.css", ["../public/login.css", "text/css; charset=utf-8"]],
  ["/login.js", ["../public/login.js", "text/javascript; charset=utf-8"]],
  ["/wallet", ["../public/wallet.html", "text/html; charset=utf-8"]],
  ["/wallet/", ["../public/wallet.html", "text/html; charset=utf-8"]],
  ["/cashier", ["../public/wallet.html", "text/html; charset=utf-8"]],
  ["/cashier/", ["../public/wallet.html", "text/html; charset=utf-8"]],
  ["/wallet.css", ["../public/wallet.css", "text/css; charset=utf-8"]],
  ["/wallet.js", ["../public/wallet.js", "text/javascript; charset=utf-8"]],
  [
    "/assets/aistudio/baja-casino-bg_0c940577.jpg",
    ["../public/assets/aistudio/baja-casino-bg_0c940577.jpg", "image/jpeg"],
  ],
  ["/client", ["../client/index.html", "text/html; charset=utf-8"]],
  ["/client/", ["../client/index.html", "text/html; charset=utf-8"]],
  ["/table-room", ["../client/index.html", "text/html; charset=utf-8"]],
  ["/table-room/", ["../client/index.html", "text/html; charset=utf-8"]],
  ["/tables", ["../client/index.html", "text/html; charset=utf-8"]],
  ["/client/artifacts.js", ["../client/artifacts.js", "text/javascript; charset=utf-8"]],
  ["/client/styles.css", ["../client/styles.css", "text/css; charset=utf-8"]],
  ["/client/app.js", ["../client/app.js", "text/javascript; charset=utf-8"]],
  [
    "/client/bonus-audio.js",
    ["../client/bonus-audio.js", "text/javascript; charset=utf-8"],
  ],
  [
    "/client/fx-controller.js",
    ["../client/fx-controller.js", "text/javascript; charset=utf-8"],
  ],
  [
    "/client/phaser.min.js",
    [
      "../node_modules/phaser/dist/phaser.min.js",
      "text/javascript; charset=utf-8",
    ],
  ],
  [
    "/client/assets/slots/question.svg",
    ["../client/assets/slots/question.svg", "image/svg+xml"],
  ],
  [
    "/client/assets/slots/seven.svg",
    ["../client/assets/slots/seven.svg", "image/svg+xml"],
  ],
  [
    "/client/assets/slots/cherry.svg",
    ["../client/assets/slots/cherry.svg", "image/svg+xml"],
  ],
  [
    "/client/assets/slots/orange.svg",
    ["../client/assets/slots/orange.svg", "image/svg+xml"],
  ],
  [
    "/client/assets/slots/watermelon.svg",
    ["../client/assets/slots/watermelon.svg", "image/svg+xml"],
  ],
  [
    "/client/assets/slots/grapes.svg",
    ["../client/assets/slots/grapes.svg", "image/svg+xml"],
  ],
  [
    "/client/assets/audio/sfx/card-fan-1.ogg",
    ["../client/assets/audio/sfx/card-fan-1.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/sfx/card-place-1.ogg",
    ["../client/assets/audio/sfx/card-place-1.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/sfx/card-place-2.ogg",
    ["../client/assets/audio/sfx/card-place-2.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/sfx/card-place-3.ogg",
    ["../client/assets/audio/sfx/card-place-3.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/sfx/card-place-4.ogg",
    ["../client/assets/audio/sfx/card-place-4.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/sfx/card-shuffle.ogg",
    ["../client/assets/audio/sfx/card-shuffle.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/sfx/card-slide-1.ogg",
    ["../client/assets/audio/sfx/card-slide-1.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/sfx/card-slide-2.ogg",
    ["../client/assets/audio/sfx/card-slide-2.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/sfx/chip-lay-1.ogg",
    ["../client/assets/audio/sfx/chip-lay-1.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/sfx/chip-lay-2.ogg",
    ["../client/assets/audio/sfx/chip-lay-2.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/sfx/chip-lay-3.ogg",
    ["../client/assets/audio/sfx/chip-lay-3.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/sfx/chips-collide-1.ogg",
    ["../client/assets/audio/sfx/chips-collide-1.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/sfx/chips-collide-2.ogg",
    ["../client/assets/audio/sfx/chips-collide-2.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/sfx/chips-handle-1.ogg",
    ["../client/assets/audio/sfx/chips-handle-1.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/sfx/chips-handle-2.ogg",
    ["../client/assets/audio/sfx/chips-handle-2.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/sfx/chips-stack-1.ogg",
    ["../client/assets/audio/sfx/chips-stack-1.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/sfx/dice-shake-1.ogg",
    ["../client/assets/audio/sfx/dice-shake-1.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/sfx/dice-shake-2.ogg",
    ["../client/assets/audio/sfx/dice-shake-2.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/sfx/dice-throw-1.ogg",
    ["../client/assets/audio/sfx/dice-throw-1.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/sfx/die-throw-1.ogg",
    ["../client/assets/audio/sfx/die-throw-1.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/sfx/die-throw-2.ogg",
    ["../client/assets/audio/sfx/die-throw-2.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/blackjack-bust.ogg",
    ["../client/assets/audio/voices/blackjack-bust.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/blackjack-dealer-wins.ogg",
    ["../client/assets/audio/voices/blackjack-dealer-wins.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/blackjack-natural.ogg",
    ["../client/assets/audio/voices/blackjack-natural.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/blackjack-push.ogg",
    ["../client/assets/audio/voices/blackjack-push.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/blackjack-victory.ogg",
    ["../client/assets/audio/voices/blackjack-victory.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/bonus-fortune-wheel.ogg",
    ["../client/assets/audio/voices/bonus-fortune-wheel.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/bonus-puzzle-and-wheel.ogg",
    ["../client/assets/audio/voices/bonus-puzzle-and-wheel.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/bonus-puzzle.ogg",
    ["../client/assets/audio/voices/bonus-puzzle.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/coin-victory.ogg",
    ["../client/assets/audio/voices/coin-victory.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/dice-exact-hit.ogg",
    ["../client/assets/audio/voices/dice-exact-hit.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/dice-round-over.ogg",
    ["../client/assets/audio/voices/dice-round-over.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/double-bonus.ogg",
    ["../client/assets/audio/voices/double-bonus.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/poker-no-match.ogg",
    ["../client/assets/audio/voices/poker-no-match.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/poker-power-hand.ogg",
    ["../client/assets/audio/voices/poker-power-hand.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/poker-royal-flush.ogg",
    ["../client/assets/audio/voices/poker-royal-flush.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/roulette-direct-hit.ogg",
    ["../client/assets/audio/voices/roulette-direct-hit.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/roulette-next-spin.ogg",
    ["../client/assets/audio/voices/roulette-next-spin.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/slots-big-reel-win.ogg",
    ["../client/assets/audio/voices/slots-big-reel-win.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/wheel-10x.ogg",
    ["../client/assets/audio/voices/wheel-10x.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/wheel-2x-double.ogg",
    ["../client/assets/audio/voices/wheel-2x-double.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/wheel-2x-echo.ogg",
    ["../client/assets/audio/voices/wheel-2x-echo.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/wheel-3x.ogg",
    ["../client/assets/audio/voices/wheel-3x.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/wheel-4x.ogg",
    ["../client/assets/audio/voices/wheel-4x.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/wheel-5x.ogg",
    ["../client/assets/audio/voices/wheel-5x.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/voices/wheel-8x.ogg",
    ["../client/assets/audio/voices/wheel-8x.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/soundtracks/lucky-lounge-arcade-bonus.ogg",
    ["../client/assets/audio/soundtracks/lucky-lounge-arcade-bonus.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/soundtracks/lucky-lounge-arcade-idle.ogg",
    ["../client/assets/audio/soundtracks/lucky-lounge-arcade-idle.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/soundtracks/lucky-lounge-lounge-bonus.ogg",
    ["../client/assets/audio/soundtracks/lucky-lounge-lounge-bonus.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/soundtracks/lucky-lounge-lounge-idle.ogg",
    ["../client/assets/audio/soundtracks/lucky-lounge-lounge-idle.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/soundtracks/lucky-lounge-midnight-bonus.ogg",
    ["../client/assets/audio/soundtracks/lucky-lounge-midnight-bonus.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/soundtracks/lucky-lounge-midnight-idle.ogg",
    ["../client/assets/audio/soundtracks/lucky-lounge-midnight-idle.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/soundtracks/lucky-lounge-neon-bonus.ogg",
    ["../client/assets/audio/soundtracks/lucky-lounge-neon-bonus.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/soundtracks/lucky-lounge-neon-idle.ogg",
    ["../client/assets/audio/soundtracks/lucky-lounge-neon-idle.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/soundtracks/lucky-lounge-velvet-bonus.ogg",
    ["../client/assets/audio/soundtracks/lucky-lounge-velvet-bonus.ogg", "audio/ogg"],
  ],
  [
    "/client/assets/audio/soundtracks/lucky-lounge-velvet-idle.ogg",
    ["../client/assets/audio/soundtracks/lucky-lounge-velvet-idle.ogg", "audio/ogg"],
  ],
]);

function sendJson(response, status, data) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(data));
}

function isAdminTokenEnvValid() {
  const expected = process.env.ADMIN_TOKEN;
  return typeof expected === "string" && expected.length >= 32;
}

function hasShortAdminTokenEnv() {
  const expected = process.env.ADMIN_TOKEN;
  return typeof expected === "string" && expected.length > 0 && expected.length < 32;
}

function validAdminToken(request, candidate = request.headers["x-admin-token"]) {
  const expected = process.env.ADMIN_TOKEN;
  if (!expected || expected.length < 32 || typeof candidate !== "string")
    return false;
  const expectedBytes = Buffer.from(expected);
  const suppliedBytes = Buffer.from(candidate);
  return (
    expectedBytes.length === suppliedBytes.length &&
    timingSafeEqual(expectedBytes, suppliedBytes)
  );
}

function setSecurityHeaders(response) {
  response.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; manifest-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self' ws: wss:; img-src 'self' data: blob:; base-uri 'none'; form-action 'self'; frame-ancestors 'self' https:",
  );
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Referrer-Policy", "no-referrer");
  response.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()",
  );
}

function cookieValue(request, name) {
  const cookieHeader = request.headers.cookie ?? "";
  const cookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));
  return cookie?.slice(name.length + 1);
}

function setSessionCookie(request, response, sessionId) {
  const forwardedProto = String(request.headers["x-forwarded-proto"] ?? "")
    .split(",")[0]
    .trim()
    .toLowerCase();
  const isHttps = request.socket.encrypted || forwardedProto === "https";
  const sameSiteAndSecure = isHttps
    ? "SameSite=None; Path=/; Max-Age=" + SESSION_MAX_AGE_SECONDS + "; Secure; Partitioned"
    : "SameSite=Strict; Path=/; Max-Age=" + SESSION_MAX_AGE_SECONDS;
  response.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE}=${sessionId}; HttpOnly; ${sameSiteAndSecure}`,
  );
}

function getOrCreateSession(request, response, store) {
  const existingId = cookieValue(request, SESSION_COOKIE);
  const existingSession = existingId ? store.get(existingId) : undefined;
  if (existingSession) return existingSession;

  const id = randomBytes(32).toString("base64url");
  const session = store.create(id, STARTING_BALANCE, Date.now());
  setSessionCookie(request, response, id);
  return session;
}

function checkRateLimit(key) {
  const now = Date.now();
  if (rateLimits.size >= 500) {
    for (const [trackedKey, requests] of rateLimits) {
      if (!requests.some((time) => now - time < RATE_WINDOW_MS))
        rateLimits.delete(trackedKey);
    }
  }
  const requests = (rateLimits.get(key) ?? []).filter(
    (time) => now - time < RATE_WINDOW_MS,
  );
  if (requests.length >= RATE_LIMIT) {
    rateLimits.set(key, requests);
    return false;
  }
  requests.push(now);
  rateLimits.set(key, requests);
  return true;
}

async function readJson(request) {
  if (
    !request.headers["content-type"]
      ?.toLowerCase()
      .startsWith("application/json")
  ) {
    throw Object.assign(new Error("Content-Type must be application/json."), {
      status: 415,
    });
  }

  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (Buffer.byteLength(body) > 1024) {
      throw Object.assign(new Error("Request body is too large."), {
        status: 413,
      });
    }
  }

  try {
    return JSON.parse(body);
  } catch {
    throw Object.assign(new Error("Request body must be valid JSON."), {
      status: 400,
    });
  }
}

function validatePlayRequest(input, balance, freeSpins = 0) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return "Provide a valid game request.";
  }

  if (input.game === "blackjack") {
    return "Blackjack uses the persistent deal/action flow; do not use /api/play or place_bet.";
  }

  if (
    ![
      "slots",
      "fortune-slots",
      ...THEMED_SLOT_IDS,
      "roulette",
      "baccarat",
      "craps",
      "threecard",
      "coin",
      "dice",
    ].includes(input.game)
  ) {
    return "Choose a supported game.";
  }

  if (
    input.currency !== undefined &&
    !["USD", "MXN"].includes(String(input.currency).toUpperCase())
  ) {
    return "Choose a supported reward currency (USD or MXN).";
  }

  const isSlots = isSlotGameId(input.game);
  const slotPaylineCount = isSlots ? getSlotPaylineCount(input.game) : 0;
  const maximumBet = isSlots ? 10 : MAX_BET;
  if (
    !Number.isSafeInteger(input.bet) ||
    input.bet < 1 ||
    input.bet > maximumBet
  ) {
    return isSlots
      ? "Slot line bet must be a whole number from 1 to 10 credits."
      : `Bet must be a whole number from 1 to ${MAX_BET}.`;
  }

  let roulettePickCount = 1;
  if (input.game === "roulette") {
    try {
      roulettePickCount = normalizeRouletteChoices(input.choice).picks.length;
    } catch (error) {
      return error.message;
    }
  }

  const isThemedSlot = THEMED_SLOT_IDS.includes(input.game);
  const usingFreeSpin = Boolean(input.useFreeSpin) && isThemedSlot;
  if (usingFreeSpin) {
    if (freeSpins < 1) {
      return "No free bonus spins remaining.";
    }
  } else {
    const totalBet = isSlots
      ? input.bet * slotPaylineCount
      : input.game === "roulette"
        ? input.bet * roulettePickCount
        : input.bet;
    if (totalBet > balance) {
      return isSlots
        ? `Your total slot wager across ${slotPaylineCount} paylines cannot exceed your balance.`
        : input.game === "roulette" && roulettePickCount > 1
          ? `Your total roulette wager (${input.bet} × ${roulettePickCount} = ${totalBet} credits) cannot exceed your balance.`
          : "Your bet cannot exceed your balance.";
    }
  }
  if (
    input.game === "baccarat" &&
    !BACCARAT_CHOICES.includes(String(input.choice || "").toLowerCase())
  ) {
    return "Choose player, banker, or tie for Baccarat.";
  }
  if (
    input.game === "craps" &&
    !CRAPS_CHOICES.includes(String(input.choice || "").toLowerCase())
  ) {
    return "Choose pass, field, any7, yo11, or snakeeyes for Craps.";
  }
  if (
    input.game === "threecard" &&
    !THREECARD_CHOICES.includes(String(input.choice || "ante").toLowerCase())
  ) {
    return "Choose ante or pairplus for Three Card Poker.";
  }
  if (input.game === "coin" && !["heads", "tails"].includes(input.choice)) {
    return "Choose heads or tails.";
  }
  if (
    input.game === "dice" &&
    (!Number.isInteger(input.choice) || input.choice < 1 || input.choice > 6)
  ) {
    return "Choose a die face from 1 to 6.";
  }
  if (!requestIdFrom(input))
    return "Provide a valid requestId for this game command.";

  return null;
}

function playForSession(store, sessionId, input) {
  return store.transaction(() => {
    const session = store.get(sessionId);
    if (!session)
      return {
        error: "Game session is invalid. Reload the page to start a new one.",
      };
    if (input?.game === "blackjack") {
      return {
        error:
          "Blackjack uses the persistent deal/action flow; do not use /api/play or place_bet.",
        code: "use_blackjack_flow",
        status: 409,
      };
    }
    const requestId = requestIdFrom(input);
    const scopeId = commandScope(session);
    const commandType = `instant-game:${input?.game ?? "invalid"}`;
    const payloadHash = hashInstantGameCommand(input);
    if (requestId) {
      const receipt = store.getGameReceipt(scopeId, requestId);
      if (receipt) {
        if (
          receipt.commandType !== commandType ||
          receipt.payloadHash !== payloadHash
        ) {
          return {
            error:
              "This requestId was already used for a different game command.",
            code: "request_conflict",
            status: 409,
          };
        }
        const replay = { ...receipt.response };
        Object.defineProperty(replay, "replayed", {
          value: true,
          enumerable: false,
        });
        return replay;
      }
    }
    if (session.blackjack)
      return { error: "Finish your current blackjack hand first." };
    if (session.poker)
      return { error: "Finish your current video poker hand first." };

    const progress = slotHeatByScope.get(scopeId) ?? { streak: 0, freeSpins: 0 };
    const validationError = validatePlayRequest(input, session.balance, progress.freeSpins);
    if (validationError) return { error: validationError };

    const playable = assertGamePlayable(input.game);
    if (!playable.ok) return { error: playable.error };

    const isThemedSlot = THEMED_SLOT_IDS.includes(input.game);
    const usingFreeSpin = Boolean(input.useFreeSpin) && isThemedSlot && progress.freeSpins > 0;
    const { payout, result } = playGame({
      ...input,
      streak: isThemedSlot ? progress.streak : 0,
    });
    const isSlots = isSlotGameId(input.game);
    const rouletteCount =
      input.game === "roulette" && Array.isArray(input.choice)
        ? input.choice.length
        : 1;
    const nominalBet = isSlots
      ? input.bet * getSlotPaylineCount(input.game)
      : input.game === "roulette"
        ? input.bet * rouletteCount
        : input.bet;
    const totalBet = usingFreeSpin ? 0 : nominalBet;
    const balance = session.balance - totalBet + payout;
    const updated = store.recordGame(sessionId, {
      balance,
      blackjack: null,
      gameResult: {
        game: input.game,
        won: payout > totalBet,
        patternBonus: isSlots && result.bonusLines.length > 0,
      },
    });

    let nextStreak = progress.streak;
    let nextFreeSpins = progress.freeSpins;
    if (isThemedSlot) {
      nextStreak = payout > 0 ? progress.streak + 1 : 0;
      nextFreeSpins = Math.max(
        0,
        progress.freeSpins - (usingFreeSpin ? 1 : 0) + (result.freeSpinsAwarded || 0),
      );
      if (slotHeatByScope.size > 2000) {
        const firstKey = slotHeatByScope.keys().next().value;
        if (firstKey) slotHeatByScope.delete(firstKey);
      }
      slotHeatByScope.set(scopeId, { streak: nextStreak, freeSpins: nextFreeSpins });
    }

    const currency = normalizeCurrency(input.currency);
    const rewardMoney = {
      currency,
      creditRate: CURRENCY_CONFIG[currency].creditRate,
      bet: formatRewardMoney(totalBet, currency),
      payout: formatRewardMoney(payout, currency),
      net: formatRewardMoney(payout - totalBet, currency),
      balance: formatRewardMoney(balance, currency),
    };

    const response = {
      balance,
      bet: totalBet,
      lineBet: isSlots ? input.bet : null,
      payout,
      net: payout - totalBet,
      currency,
      currencies: CURRENCY_CONFIG,
      rewardMoney,
      wasFreeSpin: usingFreeSpin,
      streak: isThemedSlot ? nextStreak : undefined,
      freeSpinsRemaining: isThemedSlot ? nextFreeSpins : undefined,
      result,
      newAchievements: achievementLabels(updated.newAchievements),
    };
    store.saveGameReceipt({
      scopeId,
      requestId,
      commandType,
      payloadHash,
      response,
      createdAt: Date.now(),
    });
    return response;
  });
}

const SUPPORTED_COUNTRIES = new Set(["US", "MX", "CA", "OTHER"]);

function normalizeCountry(value, fallback = "US") {
  if (value === undefined || value === null || String(value).trim() === "") {
    return fallback;
  }
  const code = String(value).trim().toUpperCase();
  if (!SUPPORTED_COUNTRIES.has(code)) {
    throw Object.assign(new Error("Choose a supported country (US, MX, CA, or OTHER)."), { status: 400 });
  }
  return code;
}

function countryToCurrency(country) {
  return normalizeCountry(country, "US") === "MX" ? "MXN" : "USD";
}

function normalizePreferredCurrency(value) {
  if (
    value === undefined ||
    value === null ||
    String(value).trim() === "" ||
    String(value).trim().toLowerCase() === "auto"
  ) {
    return null;
  }
  const raw = String(value).trim();
  const upper = raw.toUpperCase();
  if (upper === "USD" || upper === "MXN") return upper;
  if (raw.toLowerCase() === "credits") return "credits";
  throw Object.assign(new Error("Choose Auto, USD, MXN, or Credits for display currency."), { status: 400 });
}

function resolveAccountCurrency(account) {
  if (!account) return "USD";
  if (
    account.preferredCurrency === "USD" ||
    account.preferredCurrency === "MXN" ||
    account.preferredCurrency === "credits"
  ) {
    return account.preferredCurrency;
  }
  return countryToCurrency(account.country);
}

function accountScopeKey(userId) {
  if (!userId) return "guest";
  return createHash("sha256").update(`scope:${userId}`).digest("hex").slice(0, 16);
}

function publicAccount(session) {
  if (!session?.account) return null;
  const country = session.account.country || "US";
  const preferredCurrency = session.account.preferredCurrency ?? null;
  return {
    scopeKey: accountScopeKey(session.userId),
    displayName: session.account.displayName,
    email: session.account.email,
    country,
    preferredCurrency,
    currency: resolveAccountCurrency({ country, preferredCurrency }),
    bestBalance: session.account.bestBalance,
    gamesPlayed: session.account.gamesPlayed,
    wins: session.account.wins,
    games: session.account.games,
    leaderboardOptIn: session.account.leaderboardOptIn,
    lastDailyRewardDay: session.account.lastDailyRewardDay,
    achievements: session.account.achievements.map((id) => ({
      id,
      ...ACHIEVEMENTS[id],
    })),
  };
}

function safeUserError(error) {
  if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
    return "That email or display name is already in use.";
  }
  throw error;
}

function clientIpKey(request) {
  const forwarded = String(request.headers["x-forwarded-for"] ?? "")
    .split(",")[0]
    .trim();
  return forwarded || request.socket.remoteAddress || "unknown";
}

function loginRateLimitKey(request) {
  return `login:${clientIpKey(request)}`;
}

function validDisplayName(value) {
  return (
    typeof value === "string" &&
    value.trim().length >= 3 &&
    value.trim().length <= 20 &&
    /^[A-Za-z0-9 _-]+$/.test(value.trim())
  );
}

function achievementLabels(ids = []) {
  return ids
    .filter((id) => ACHIEVEMENTS[id])
    .map((id) => ACHIEVEMENTS[id].title);
}

export function isSameOrigin(request) {
  const origin = request.headers.origin;
  if (!origin) return true;

  try {
    const originUrl = new URL(origin);
    const originHost = originUrl.host.toLowerCase();
    const normalizeHost = (value) => {
      const clean = String(value ?? "").trim().toLowerCase();
      if (!clean) return "";
      if (originUrl.protocol === "https:" && clean.endsWith(":443")) {
        return clean.slice(0, -4);
      }
      if (originUrl.protocol === "http:" && clean.endsWith(":80")) {
        return clean.slice(0, -3);
      }
      return clean;
    };
    const forwardedHost = normalizeHost(
      String(request.headers["x-forwarded-host"] ?? "").split(",")[0],
    );
    const rawHost = normalizeHost(request.headers.host);
    const forwardedHeader = String(request.headers.forwarded ?? "");
    const rfcHostMatch = forwardedHeader.match(/\bhost="?([^";,\s]+)"?/i);
    const rfcHost = normalizeHost(rfcHostMatch?.[1]);
    return (
      originHost === rawHost ||
      (forwardedHost.length > 0 && originHost === forwardedHost) ||
      (rfcHost.length > 0 && originHost === rfcHost)
    );
  } catch {
    return false;
  }
}

function requestIdFrom(input) {
  return typeof input?.requestId === "string" &&
    /^[\w-]{1,64}$/.test(input.requestId)
    ? input.requestId
    : null;
}

function blackjackResponse(store, sessionId, action, input) {
  return store.transaction(() => {
    const session = store.get(sessionId);
    if (!session)
      return {
        error: "Game session is invalid. Reload the page to start a new one.",
      };

    if (action === "deal") {
      if (
        !input ||
        !Number.isSafeInteger(input.bet) ||
        input.bet < 1 ||
        input.bet > MAX_BET
      ) {
        return { error: `Bet must be a whole number from 1 to ${MAX_BET}.` };
      }
      if (session.blackjack)
        return { error: "Finish your current blackjack hand first." };
      if (session.poker)
        return { error: "Finish your current video poker hand first." };
      if (input.bet > session.balance)
        return { error: "Your bet cannot exceed your balance." };

      const hand = startBlackjack(input.bet);
      const finished = hand.status === "finished";
      const balance =
        session.balance - input.bet + (finished ? hand.payout : 0);
      const saved = finished
        ? store.recordGame(sessionId, {
            balance,
            blackjack: null,
            gameResult: { game: "blackjack", won: hand.payout > input.bet },
          })
        : {
            session: store.update(sessionId, { balance, blackjack: hand }),
            newAchievements: [],
          };
      return {
        event: finished ? "blackjack_over" : "blackjack_start",
        payload: {
          state: publicBlackjackState(hand, saved.session.balance),
          bet: hand.bet,
          payout: finished ? hand.payout : 0,
          balance: saved.session.balance,
          newAchievements: achievementLabels(saved.newAchievements),
        },
      };
    }

    if (!session.blackjack || session.blackjack.status !== "playing") {
      return { error: "There is no active blackjack hand." };
    }
    const actions = publicBlackjackState(
      session.blackjack,
      session.balance,
    ).legalActions;
    if (
      !input ||
      !["hit", "stand", "split", "double"].includes(input.action) ||
      !actions.includes(input.action)
    ) {
      return {
        error: "That action is not available for this hand or balance.",
      };
    }

    let balance = session.balance;
    let hand;
    if (input.action === "split") {
      balance -= session.blackjack.hands[session.blackjack.activeHandIndex].bet;
      hand = splitBlackjack(session.blackjack);
    } else if (input.action === "double") {
      balance -= session.blackjack.hands[session.blackjack.activeHandIndex].bet;
      hand = doubleDownBlackjack(session.blackjack);
    } else {
      hand =
        input.action === "hit"
          ? hitBlackjack(session.blackjack)
          : standBlackjack(session.blackjack);
    }
    const finished = hand.status === "finished";
    balance += finished ? hand.payout : 0;
    const saved = finished
      ? store.recordGame(sessionId, {
          balance,
          blackjack: null,
          gameResult: { game: "blackjack", won: hand.payout > hand.bet },
        })
      : {
          session: store.update(sessionId, { balance, blackjack: hand }),
          newAchievements: [],
        };
    return {
      event: finished ? "blackjack_over" : "blackjack_update",
      payload: {
        state: publicBlackjackState(hand, balance),
        bet: hand.hands.reduce(
          (total, playerHand) => total + playerHand.bet,
          0,
        ),
        payout: finished ? hand.payout : 0,
        balance: saved.session.balance,
        newAchievements: achievementLabels(saved.newAchievements),
      },
    };
  });
}

function videoPokerResponse(store, sessionId, action, input) {
  return store.transaction(() => {
    const session = store.get(sessionId);
    if (!session)
      return {
        error: "Game session is invalid. Reload the page to start a new one.",
      };

    if (action === "deal") {
      if (
        !input ||
        !Number.isSafeInteger(input.bet) ||
        input.bet < 1 ||
        input.bet > MAX_BET
      ) {
        return { error: `Bet must be a whole number from 1 to ${MAX_BET}.` };
      }
      if (session.blackjack)
        return { error: "Finish your current blackjack hand first." };
      if (session.poker)
        return { error: "Finish your current video poker hand first." };
      if (input.bet > session.balance)
        return { error: "Your bet cannot exceed your balance." };

      const hand = startVideoPoker(input.bet);
      const balance = session.balance - input.bet;
      const saved = store.update(sessionId, {
        balance,
        blackjack: null,
        poker: hand,
      });
      return {
        event: "video_poker_start",
        payload: { state: publicVideoPokerState(hand), balance: saved.balance },
      };
    }

    if (!session.poker || session.poker.status !== "draw") {
      return { error: "There is no active video poker hand." };
    }
    const settled = drawVideoPoker(session.poker, input?.holds);
    const balance = session.balance + settled.payout;
    const saved = store.recordGame(sessionId, {
      balance,
      blackjack: null,
      poker: null,
      gameResult: { game: "poker", won: settled.payout > settled.hand.bet },
    });
    return {
      event: "video_poker_result",
      payload: {
        state: publicVideoPokerState(settled.hand),
        outcome: settled.outcome,
        multiplier: settled.multiplier,
        bet: settled.hand.bet,
        payout: settled.payout,
        net: settled.payout - settled.hand.bet,
        balance: saved.session.balance,
        newAchievements: achievementLabels(saved.newAchievements),
      },
    };
  });
}

export function attachRealtime(io, store = sessionStore) {
  globalThis.__luckyLoungeIo = io;
  io.use((socket, next) => {
    const request = socket.request;
    if (!isSameOrigin(request)) {
      next(new Error("Cross-origin connections are not allowed."));
      return;
    }

    const sessionId = cookieValue(request, SESSION_COOKIE);
    if (!store.get(sessionId)) {
      next(
        new Error(
          "Game session is missing or invalid. Refresh the page to reconnect.",
        ),
      );
      return;
    }

    socket.data.sessionId = sessionId;
    next();
  });



  io.on("connection", (socket) => {
    activeSocketCount += 1;
    socket.once("disconnect", () => {
      activeSocketCount -= 1;
    });
    const { sessionId } = socket.data;
    const session = store.get(sessionId);
    if (!session) {
      socket.disconnect(true);
      return;
    }
    socket.emit("balance_update", session.balance);

    const rejectGameRequest = (requestId, failure) => {
      const details =
        typeof failure === "string" ? { error: failure } : failure;
      socket.emit("game_error", {
        requestId,
        error: details.error,
        ...(details.code ? { code: details.code } : {}),
      });
    };

    socket.on("video_poker_resume", () => {
      const current = store.get(sessionId);
      if (current?.poker) {
        socket.emit("video_poker_start", {
          requestId: null,
          state: publicVideoPokerState(current.poker),
          balance: current.balance,
          resumed: true,
        });
      }
    });

    socket.on("video_poker_deal", (input) => {
      const requestId = requestIdFrom(input);
      const playable = assertGamePlayable("poker");
      if (!playable.ok) {
        rejectGameRequest(requestId, playable.error);
        return;
      }
      if (!checkRateLimit(sessionId)) {
        rejectGameRequest(
          requestId,
          "Too many requests. Please wait a moment.",
        );
        return;
      }
      try {
        const response = videoPokerResponse(store, sessionId, "deal", input);
        if (response.error) {
          rejectGameRequest(requestId, response.error);
          return;
        }
        socket.emit("balance_update", response.payload.balance);
        socket.emit(response.event, { ...response.payload, requestId });
      } catch (error) {
        console.error("Video poker deal failed:", error);
        rejectGameRequest(
          requestId,
          "The video poker hand could not be dealt. No credits were deducted.",
        );
      }
    });

    socket.on("video_poker_draw", (input) => {
      const requestId = requestIdFrom(input);
      if (!checkRateLimit(sessionId)) {
        rejectGameRequest(
          requestId,
          "Too many requests. Please wait a moment.",
        );
        return;
      }
      try {
        const response = videoPokerResponse(store, sessionId, "draw", input);
        if (response.error) {
          rejectGameRequest(requestId, response.error);
          return;
        }
        socket.emit("balance_update", response.payload.balance);
        socket.emit(response.event, { ...response.payload, requestId });
      } catch (error) {
        console.error("Video poker draw failed:", error);
        rejectGameRequest(
          requestId,
          "The video poker draw could not be completed.",
        );
      }
    });

    socket.on("place_bet", (input) => {
      const requestId = requestIdFrom(input);
      const requestedGame = typeof input?.game === "string" ? input.game : "slots";
      const playable = assertGamePlayable(requestedGame);
      if (!playable.ok) {
        rejectGameRequest(requestId, playable.error);
        return;
      }
      if (!checkRateLimit(sessionId)) {
        rejectGameRequest(
          requestId,
          "Too many requests. Please wait a moment.",
        );
        return;
      }

      try {
        const response = playForSession(store, sessionId, input);
        if (response.error) {
          rejectGameRequest(requestId, response);
          return;
        }

        if (!response.replayed) socket.emit("balance_update", response.balance);
        socket.emit("spin_result", {
          ...response,
          game: input.game,
          requestId,
        });
      } catch (error) {
        console.error("Realtime game request failed:", error);
        rejectGameRequest(requestId, "An unexpected game error occurred.");
      }
    });

    socket.on("blackjack_resume", () => {
      const activeSession = store.get(sessionId);
      if (!activeSession?.blackjack) return;
      socket.emit("blackjack_start", {
        requestId: null,
        state: publicBlackjackState(
          activeSession.blackjack,
          activeSession.balance,
        ),
        bet: activeSession.blackjack.bet,
        payout: 0,
        balance: activeSession.balance,
        resumed: true,
      });
    });

    socket.on("blackjack_deal", (input) => {
      const requestId = requestIdFrom(input);
      const playable = assertGamePlayable("blackjack");
      if (!playable.ok) {
        rejectGameRequest(requestId, playable.error);
        return;
      }
      if (!checkRateLimit(sessionId)) {
        rejectGameRequest(
          requestId,
          "Too many requests. Please wait a moment.",
        );
        return;
      }

      try {
        const response = blackjackResponse(store, sessionId, "deal", input);
        if (response.error) {
          rejectGameRequest(requestId, response.error);
          return;
        }
        socket.emit("balance_update", response.payload.balance);
        socket.emit(response.event, { ...response.payload, requestId });
      } catch (error) {
        console.error("Blackjack deal failed:", error);
        rejectGameRequest(
          requestId,
          "The hand could not be dealt. No credits were deducted.",
        );
      }
    });

    socket.on("blackjack_action", (input) => {
      const requestId = requestIdFrom(input);
      if (!checkRateLimit(sessionId)) {
        rejectGameRequest(
          requestId,
          "Too many requests. Please wait a moment.",
        );
        return;
      }

      try {
        const response = blackjackResponse(store, sessionId, "action", input);
        if (response.error) {
          rejectGameRequest(requestId, response.error);
          return;
        }
        socket.emit("balance_update", response.payload.balance);
        socket.emit(response.event, { ...response.payload, requestId });
      } catch (error) {
        console.error("Blackjack action failed:", error);
        rejectGameRequest(
          requestId,
          "The blackjack action could not be completed.",
        );
      }
    });
  });
}

async function serveStatic(pathname, response) {
  const file = staticFiles.get(pathname);
  if (!file) return false;

  const [filename, contentType] = file;
  const content = await readFile(new URL(filename, import.meta.url));
  response.writeHead(200, {
    "Content-Type": contentType,
    "Cache-Control": "no-cache",
  });
  response.end(content);
  return true;
}

function disconnectSessionSockets(sessionId) {
  const targetIo = globalThis.__luckyLoungeIo;
  const sockets = targetIo?.sockets?.sockets;
  if (!sockets || !sessionId) return;
  for (const sock of sockets.values()) {
    if (sock.data?.sessionId === sessionId) {
      sock.disconnect(true);
    }
  }
}

export function createApp(store = sessionStore) {
  function broadcastLobbyEvent(type, text, severity = "info") {
    const targetIo = globalThis.__luckyLoungeIo;
    if (!targetIo || typeof targetIo.emit !== "function") return;
    const eventPayload = {
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type,
      text,
      severity,
      timestamp: new Date().toISOString(),
    };
    targetIo.emit("lobby_event", eventPayload);
    targetIo.emit("lobby_config_updated", getPublicLobbyConfig());
  }

  return async (request, response) => {
    setSecurityHeaders(response);

    try {
      const url = new URL(
        request.url,
        `http://${request.headers.host ?? "localhost"}`,
      );
      if (url.pathname.startsWith("/api/")) {
        response.setHeader("Cache-Control", "no-store");
        if (!isSameOrigin(request)) {
          sendJson(response, 403, {
            error: "Cross-origin requests are not allowed.",
          });
          return;
        }

        if (url.pathname.startsWith("/api/admin/")) {
          if (hasShortAdminTokenEnv()) {
            sendJson(response, 503, {
              error:
                "Admin controls are disabled. Configure an ADMIN_TOKEN of at least 32 characters.",
            });
            return;
          }
          if (isAdminTokenEnvValid() && !validAdminToken(request)) {
            sendJson(response, 401, {
              error: "Admin token is missing or invalid.",
            });
            return;
          }
          if (!checkRateLimit(`admin:${clientIpKey(request)}`)) {
            sendJson(response, 429, {
              error: "Too many admin requests. Please wait a moment.",
            });
            return;
          }
          if (
            request.method === "GET" &&
            url.pathname === "/api/admin/metrics"
          ) {
            sendJson(response, 200, {
              activeSockets: activeSocketCount,
              ...store.aggregateGameExposure(),
              stats: store.aggregateGameStats(),
              currencies: CURRENCY_CONFIG,
              controls: getAdminConfig(),
              slots: getSlotConfiguration(),
              capturedAt: new Date().toISOString(),
            });
            return;
          }
          if (
            request.method === "GET" &&
            url.pathname === "/api/admin/health"
          ) {
            const memory = process.memoryUsage();
            const database = store.databaseHealth();
            sendJson(response, 200, {
              ok: database.ok,
              database,
              server: {
                uptimeSeconds: Math.floor(process.uptime()),
                nodeVersion: process.version,
                activeSockets: activeSocketCount,
                rssBytes: memory.rss,
                heapUsedBytes: memory.heapUsed,
              },
              capturedAt: new Date().toISOString(),
            });
            return;
          }
          if (request.method === "GET" && url.pathname === "/api/admin/users") {
            sendJson(response, 200, {
              users: store.adminUsers(url.searchParams.get("search") ?? ""),
              adjustments: store.listAdminCreditAdjustments(25),
            });
            return;
          }
          if (request.method === "GET" && url.pathname === "/api/admin/credits/history") {
            sendJson(response, 200, {
              adjustments: store.listAdminCreditAdjustments(50),
            });
            return;
          }
          if (
            request.method === "POST" &&
            url.pathname === "/api/admin/credits"
          ) {
            const input = await readJson(request);
            const note =
              typeof input?.note === "string" ? input.note.trim() : "";
            if (
              typeof input?.email !== "string" ||
              !normalizeEmail(input.email) ||
              !Number.isSafeInteger(input?.amount) ||
              input.amount < 1 ||
              input.amount > 100000 ||
              note.length > 120
            ) {
              sendJson(response, 400, {
                error:
                  "Provide a valid account email, 1–100,000 whole credits, and an optional note of up to 120 characters.",
              });
              return;
            }
            const result = store.adminAddUserCredits({
              email: normalizeEmail(input.email),
              amount: input.amount,
              note: note || null,
            });
            if (result.error) {
              sendJson(response, 404, { error: result.error });
              return;
            }
            sendJson(response, 200, { adjustment: result });
            return;
          }
          if (
            request.method === "PUT" &&
            url.pathname === "/api/admin/slot-weights"
          ) {
            const input = await readJson(request);
            try {
              sendJson(response, 200, {
                slots: updateSlotWeights(input?.weights),
              });
            } catch (error) {
              sendJson(response, 400, { error: error.message });
            }
            return;
          }
          if (request.method === "GET" && url.pathname === "/api/admin/controls") {
            sendJson(response, 200, getAdminConfig());
            return;
          }
          if (request.method === "PUT" && url.pathname === "/api/admin/game-toggle") {
            const input = await readJson(request);
            try {
              const disabledGames = setGameDisabled(input?.game, input?.disabled);
              broadcastLobbyEvent("game-toggle", `${input?.game || "Game"} ${input?.disabled ? "paused" : "enabled"}`, "info");
              sendJson(response, 200, { disabledGames });
            } catch (error) {
              sendJson(response, 400, { error: error.message });
            }
            return;
          }
          if (request.method === "PUT" && url.pathname === "/api/admin/maintenance") {
            const input = await readJson(request);
            const maintenance = setMaintenanceMode(input ?? {});
            broadcastLobbyEvent("maintenance", maintenance.enabled ? `${maintenance.title}: ${maintenance.message}` : "Maintenance mode ended", maintenance.enabled ? "critical" : "info");
            sendJson(response, 200, { maintenance });
            return;
          }
          if (request.method === "PUT" && url.pathname === "/api/admin/banner") {
            const input = await readJson(request);
            const banner = setWarningBanner(input ?? {});
            if (banner.enabled && banner.text) broadcastLobbyEvent("banner", banner.text, banner.severity || "info");
            else globalThis.__luckyLoungeIo?.emit("lobby_config_updated", getPublicLobbyConfig());
            sendJson(response, 200, { banner });
            return;
          }
          if (request.method === "POST" && url.pathname === "/api/admin/deals") {
            const input = await readJson(request);
            try {
              const deal = createDeal(input ?? {});
              broadcastLobbyEvent("deal", `New deal: ${deal.title}${Number(deal.bonusCredits || 0) > 0 ? ` (+${Number(deal.bonusCredits).toLocaleString()} credits)` : ""}`, "info");
            sendJson(response, 201, { deal, deals: getAdminConfig().deals });
            } catch (error) {
              sendJson(response, 400, { error: error.message });
            }
            return;
          }
          if (request.method === "PATCH" && /^\/api\/admin\/deals\/[^/]+$/.test(url.pathname)) {
            const dealId = url.pathname.split("/").pop();
            const input = await readJson(request);
            try {
              const deal = toggleDeal(dealId, input?.active);
              broadcastLobbyEvent("deal", `Deal "${deal.title}" ${deal.active ? "activated" : "paused"}`, "info");
            sendJson(response, 200, { deal, deals: getAdminConfig().deals });
            } catch (error) {
              sendJson(response, 404, { error: error.message });
            }
            return;
          }
          if (request.method === "POST" && /^\/api\/admin\/tickets\/[^/]+\/review$/.test(url.pathname)) {
            const parts = url.pathname.split("/");
            const ticketId = parts[parts.length - 2];
            const input = await readJson(request);
            try {
              const ticket = reviewSupportTicket(ticketId, input ?? {});
              sendJson(response, 200, { ticket, tickets: getAdminConfig().tickets });
            } catch (error) {
              sendJson(response, 400, { error: error.message });
            }
            return;
          }
          if (request.method === "PUT" && url.pathname === "/api/admin/mode") {
            const input = await readJson(request);
            try {
              const mode = setRuntimeMode(input?.mode);
              sendJson(response, 200, { mode, controls: getAdminConfig() });
            } catch (error) {
              sendJson(response, 403, { error: error.message });
            }
            return;
          }
          sendJson(response, 404, { error: "Admin API route not found." });
          return;
        }

        if (request.method === "GET" && url.pathname === "/api/health") {
          const database = store.databaseHealth();
          sendJson(response, database.ok ? 200 : 503, {
            ok: database.ok,
            database,
          });
          return;
        }

        if (request.method === "GET" && url.pathname === "/api/lobby-config") {
          sendJson(response, 200, getPublicLobbyConfig());
          return;
        }


        if (request.method === "POST" && url.pathname === "/api/tickets") {
          const input = await readJson(request);
          try {
            const ticket = createSupportTicket(input ?? {});
            sendJson(response, 201, { ticket });
          } catch (error) {
            sendJson(response, 400, { error: error.message });
          }
          return;
        }

        if (request.method === "GET" && url.pathname === "/api/leaderboard") {
          if (
            !checkRateLimit(
              `leaderboard:${request.socket.remoteAddress ?? "unknown"}`,
            )
          ) {
            sendJson(response, 429, {
              error: "Too many requests. Please wait a moment.",
            });
            return;
          }
          sendJson(response, 200, { entries: store.leaderboard(10) });
          return;
        }

        if (request.method === "GET" && url.pathname === "/api/state") {
          const session = getOrCreateSession(request, response, store);
          if (!checkRateLimit(session.id)) {
            sendJson(response, 429, {
              error: "Too many requests. Please wait a moment.",
            });
            return;
          }
          const statePayload = {
            balance: session.balance,
            maxBet: MAX_BET,
            authenticated: Boolean(session.account),
          };
          if (session.account) {
            statePayload.scopeKey = accountScopeKey(session.userId);
            if (session.account.displayName) {
              statePayload.displayName = session.account.displayName;
            }
            statePayload.country = session.account.country || "US";
            statePayload.preferredCurrency = session.account.preferredCurrency ?? null;
            statePayload.currency = resolveAccountCurrency(session.account);
          }
          sendJson(response, 200, statePayload);
          return;
        }

        if (request.method === "GET" && url.pathname === "/api/slots/progress") {
          const session = getOrCreateSession(request, response, store);
          if (!checkRateLimit(session.id)) {
            sendJson(response, 429, {
              error: "Too many requests. Please wait a moment.",
            });
            return;
          }
          const scopeId = commandScope(session);
          sendJson(response, 200, {
            balance: session.balance,
            currencies: CURRENCY_CONFIG,
            ...(session.account
              ? {
                  scopeKey: accountScopeKey(session.userId),
                  country: session.account.country || "US",
                  currency: resolveAccountCurrency(session.account),
                }
              : {}),
            slotProgress: slotHeatByScope.get(scopeId) ?? { streak: 0, freeSpins: 0 },
          });
          return;
        }

        if (request.method === "GET" && url.pathname === "/api/account") {
          const session = store.get(cookieValue(request, SESSION_COOKIE));
          if (!session || !session.account) {
            sendJson(response, 200, { authenticated: false });
            return;
          }
          sendJson(response, 200, {
            authenticated: true,
            account: publicAccount(session),
            balance: session.balance,
            dailyRewardAvailable:
              session.account.lastDailyRewardDay !==
              new Date().toISOString().slice(0, 10),
          });
          return;
        }

        if (
          url.pathname === "/api/demo-wallet" &&
          ["GET", "POST"].includes(request.method)
        ) {
          const session = store.get(cookieValue(request, SESSION_COOKIE));
          if (!session?.account) {
            sendJson(response, 401, {
              error: "Sign in to use the demo wallet.",
            });
            return;
          }
          if (!checkRateLimit(`demo-wallet:${session.id}`)) {
            sendJson(response, 429, {
              error: "Too many demo wallet requests. Please wait a moment.",
            });
            return;
          }
          if (request.method === "GET") {
            sendJson(response, 200, {
              balance: session.balance,
              transactions: store.demoWalletHistory(session.id),
            });
            return;
          }
          const input = await readJson(request);
          if (
            !input ||
            !["deposit", "withdrawal"].includes(input.kind) ||
            !["paypal", "bank"].includes(input.method) ||
            !Number.isSafeInteger(input.amount) ||
            input.amount < 1 ||
            input.amount > 10000 ||
            !requestIdFrom(input)
          ) {
            sendJson(response, 400, {
              error:
                "Choose a simulated operation and method, 1–10,000 whole credits, and a valid request ID.",
            });
            return;
          }
          const result = store.demoWalletTransfer(session.id, input);
          if (result.error) {
            sendJson(response, 409, { error: result.error });
            return;
          }
          sendJson(response, 200, result);
          return;
        }

        if (
          request.method === "GET" &&
          url.pathname === "/api/wallet"
        ) {
          const session = store.get(cookieValue(request, SESSION_COOKIE));
          if (!session?.account) {
            sendJson(response, 401, {
              error: "Sign in to open your Cashier Wallet.",
            });
            return;
          }
          if (!checkRateLimit(`wallet:${session.id}`)) {
            sendJson(response, 429, {
              error: "Too many wallet requests. Please wait a moment.",
            });
            return;
          }
          sendJson(response, 200, {
            ...store.walletSummary(session.id),
            currencies: CURRENCY_CONFIG,
            account: publicAccount(session),
            dailyRewardAvailable:
              session.account.lastDailyRewardDay !==
              new Date().toISOString().slice(0, 10),
          });
          return;
        }

        if (
          request.method === "POST" &&
          url.pathname === "/api/wallet/methods"
        ) {
          const session = store.get(cookieValue(request, SESSION_COOKIE));
          if (!session?.account) {
            sendJson(response, 401, {
              error: "Sign in to link a card or bank account.",
            });
            return;
          }
          if (!checkRateLimit(`wallet:${session.id}`)) {
            sendJson(response, 429, {
              error: "Too many wallet requests. Please wait a moment.",
            });
            return;
          }
          const input = await readJson(request);
          const type = input?.type;
          const allowedBrands = {
            card: ["Visa", "Mastercard", "Amex"],
            bank: ["Checking", "Savings", "SPEI"],
            paypal: ["PayPal"],
          };
          const brand = typeof input?.brand === "string" ? input.brand.trim() : "";
          const holderName = typeof input?.holderName === "string" ? input.holderName.trim() : "";
          const rawLast4 = typeof input?.last4 === "string" ? input.last4.trim() : "";
          const rawLabel = typeof input?.label === "string" ? input.label.trim() : "";
          const expiry = typeof input?.expiry === "string" ? input.expiry.trim() : "";

          if (!["card", "bank", "paypal"].includes(type)) {
            sendJson(response, 400, { error: "Choose card, bank account, or PayPal." });
            return;
          }
          if (!allowedBrands[type].includes(brand)) {
            sendJson(response, 400, { error: "Choose a supported card network or bank type." });
            return;
          }
          if (holderName.length < 2 || holderName.length > 60) {
            sendJson(response, 400, { error: "Enter an account or cardholder name (2–60 characters)." });
            return;
          }

          let normalizedLast4 = rawLast4;
          let normalizedExpiry = null;
          if (type === "paypal") {
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawLast4) || rawLast4.length > 80) {
              sendJson(response, 400, { error: "Enter a valid PayPal email address." });
              return;
            }
            const [localPart, domain] = rawLast4.split("@");
            const maskedLocal = localPart.length <= 2
              ? `${localPart[0] ?? "*"}••`
              : `${localPart.slice(0, 2)}•••`;
            normalizedLast4 = `${maskedLocal}@${domain}`;
          } else {
            if (!/^\d{4}$/.test(rawLast4)) {
              sendJson(response, 400, {
                error: "Enter only the last 4 digits (never enter a full card or account number).",
              });
              return;
            }
            if (type === "card") {
              if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
                sendJson(response, 400, { error: "Enter card expiry as MM/YY." });
                return;
              }
              normalizedExpiry = expiry;
            }
          }

          const label = rawLabel.length >= 2 && rawLabel.length <= 40
            ? rawLabel
            : type === "paypal"
              ? `PayPal (${normalizedLast4})`
              : `${brand} •••• ${normalizedLast4}`;

          const added = store.addPaymentMethod(session.id, {
            methodId: randomBytes(12).toString("hex"),
            type,
            brand,
            label,
            holderName,
            last4: normalizedLast4,
            expiry: normalizedExpiry,
            setDefault: input?.setDefault === true,
          });
          if (added.error) {
            sendJson(response, added.status ?? 400, { error: added.error });
            return;
          }
          sendJson(response, 201, added);
          return;
        }

        if (
          request.method === "PATCH" &&
          /^\/api\/wallet\/methods\/[a-f0-9]+\/default$/i.test(url.pathname)
        ) {
          const session = store.get(cookieValue(request, SESSION_COOKIE));
          if (!session?.account) {
            sendJson(response, 401, { error: "Sign in to manage payment methods." });
            return;
          }
          const methodId = url.pathname.split("/")[4];
          const updated = store.setDefaultPaymentMethod(session.id, methodId);
          if (updated.error) {
            sendJson(response, updated.status ?? 404, { error: updated.error });
            return;
          }
          sendJson(response, 200, updated);
          return;
        }

        if (
          request.method === "DELETE" &&
          /^\/api\/wallet\/methods\/[a-f0-9]+$/i.test(url.pathname)
        ) {
          const session = store.get(cookieValue(request, SESSION_COOKIE));
          if (!session?.account) {
            sendJson(response, 401, { error: "Sign in to manage payment methods." });
            return;
          }
          const methodId = url.pathname.split("/").pop();
          const removed = store.deletePaymentMethod(session.id, methodId);
          if (removed.error) {
            sendJson(response, removed.status ?? 404, { error: removed.error });
            return;
          }
          sendJson(response, 200, removed);
          return;
        }

        if (
          request.method === "POST" &&
          url.pathname === "/api/wallet/transfer"
        ) {
          const session = store.get(cookieValue(request, SESSION_COOKIE));
          if (!session?.account) {
            sendJson(response, 401, {
              error: "Sign in to refill or withdraw from your wallet.",
            });
            return;
          }
          if (!checkRateLimit(`wallet:${session.id}`)) {
            sendJson(response, 429, {
              error: "Too many wallet requests. Please wait a moment.",
            });
            return;
          }
          const input = await readJson(request);
          const kind = input?.kind;
          const amount = input?.amount;
          const currency = normalizeCurrency(input?.currency ?? "USD");
          const methodId = typeof input?.methodId === "string" && input.methodId.trim()
            ? input.methodId.trim()
            : null;
          const methodType = typeof input?.methodType === "string" ? input.methodType.trim() : "";

          if (
            !["deposit", "withdrawal"].includes(kind) ||
            !Number.isSafeInteger(amount) ||
            amount < 1 ||
            amount > 10000 ||
            !requestIdFrom(input)
          ) {
            sendJson(response, 400, {
              error: "Choose deposit or withdrawal, 1–10,000 whole credits, and a valid request ID.",
            });
            return;
          }
          if (!methodId && !["card", "bank", "paypal"].includes(methodType)) {
            sendJson(response, 400, {
              error: "Select a saved card, bank account, or PayPal destination.",
            });
            return;
          }

          const fallbackLabels = {
            card: "Instant Card",
            bank: "Bank Transfer",
            paypal: "PayPal",
          };
          const result = store.walletTransfer(session.id, {
            requestId: requestIdFrom(input),
            referenceCode: `LL-${randomBytes(3).toString("hex").toUpperCase()}`,
            kind,
            methodId,
            methodType: methodType || "card",
            methodLabel: fallbackLabels[methodType] ?? "Instant Card",
            amount,
            currency,
          });
          if (result.error) {
            sendJson(response, result.status ?? 409, { error: result.error });
            return;
          }
          sendJson(response, 200, result);
          return;
        }

        if (
          request.method === "POST" &&
          url.pathname === "/api/auth/register"
        ) {
          if (!checkRateLimit(loginRateLimitKey(request))) {
            sendJson(response, 429, {
              error: "Too many account requests. Please wait a moment.",
            });
            return;
          }
          const input = await readJson(request);
          const validationError = validateCredentials(input ?? {});
          if (validationError) {
            sendJson(response, 400, { error: validationError });
            return;
          }
          if (!validDisplayName(input.displayName)) {
            sendJson(response, 400, {
              error: "Choose a display name between 3 and 20 characters.",
            });
            return;
          }
          const anonymousSession = getOrCreateSession(request, response, store);
          if (anonymousSession.account) {
            sendJson(response, 409, { error: "You are already signed in." });
            return;
          }

          const country = normalizeCountry(input.country, "US");
          const preferredCurrency =
            input.preferredCurrency !== undefined
              ? normalizePreferredCurrency(input.preferredCurrency)
              : null;

          const password = await hashPassword(input.password);
          const sessionId = randomBytes(32).toString("base64url");
          let session;
          try {
            session = store.register({
              anonymousSessionId: anonymousSession.id,
              sessionId,
              userId: randomBytes(16).toString("hex"),
              email: normalizeEmail(input.email),
              passwordSalt: password.salt,
              passwordHash: password.hash,
              displayName: input.displayName.trim(),
              leaderboardOptIn: input.leaderboardOptIn === true,
              country,
              preferredCurrency,
              createdAt: Date.now(),
            });
          } catch (error) {
            const message = safeUserError(error);
            sendJson(response, 409, { error: message });
            return;
          }
          disconnectSessionSockets(anonymousSession.id);
          setSessionCookie(request, response, sessionId);
          sendJson(response, 201, {
            authenticated: true,
            account: publicAccount(session),
            balance: session.balance,
            currency: resolveAccountCurrency(session.account),
            dailyRewardAvailable: true,
            emailVerified: false,
          });
          return;
        }

        if (request.method === "POST" && url.pathname === "/api/auth/login") {
          const rateKey = loginRateLimitKey(request);
          if (!checkRateLimit(rateKey)) {
            sendJson(response, 429, {
              error: "Too many account requests. Please wait a moment.",
            });
            return;
          }
          const input = await readJson(request);
          if (
            !input ||
            typeof input.email !== "string" ||
            typeof input.password !== "string" ||
            input.password.length > 128 ||
            !normalizeEmail(input.email)
          ) {
            sendJson(response, 400, {
              error: "Enter your email and password.",
            });
            return;
          }
          const loginCountry = normalizeCountry(input.country, null);
          const user = store.getByEmail(normalizeEmail(input.email));
          if (
            !user ||
            !(await verifyPassword(
              input.password,
              user.password_salt,
              user.password_hash,
            ))
          ) {
            sendJson(response, 401, {
              error: "Email or password is incorrect.",
            });
            return;
          }

          const currentSession = getOrCreateSession(request, response, store);
          const sessionId = randomBytes(32).toString("base64url");
          const session = store.createLoginSession({
            currentSessionId: currentSession.id,
            sessionId,
            userId: user.id,
            country: loginCountry,
            createdAt: Date.now(),
          });
          disconnectSessionSockets(currentSession.id);
          setSessionCookie(request, response, sessionId);
          sendJson(response, 200, {
            authenticated: true,
            account: publicAccount(session),
            balance: session.balance,
            currency: resolveAccountCurrency(session.account),
            dailyRewardAvailable:
              session.account.lastDailyRewardDay !==
              new Date().toISOString().slice(0, 10),
            emailVerified: false,
          });
          return;
        }

        if (request.method === "POST" && url.pathname === "/api/auth/logout") {
          const currentSession = store.get(
            cookieValue(request, SESSION_COOKIE),
          );
          if (!currentSession) {
            sendJson(response, 200, { authenticated: false });
            return;
          }
          const sessionId = randomBytes(32).toString("base64url");
          const guest = store.createGuestAfterLogout({
            currentSessionId: currentSession.id,
            sessionId,
            balance: STARTING_BALANCE,
            createdAt: Date.now(),
          });
          disconnectSessionSockets(currentSession.id);
          setSessionCookie(request, response, sessionId);
          sendJson(response, 200, {
            authenticated: false,
            balance: guest.balance,
          });
          return;
        }

        if (
          request.method === "POST" &&
          url.pathname === "/api/account/profile"
        ) {
          const currentSession = store.get(
            cookieValue(request, SESSION_COOKIE),
          );
          if (!currentSession?.account) {
            sendJson(response, 401, {
              error: "Sign in to update your profile.",
            });
            return;
          }
          const input = await readJson(request);
          if (
            !validDisplayName(input?.displayName) ||
            typeof input?.leaderboardOptIn !== "boolean"
          ) {
            sendJson(response, 400, {
              error: "Provide a valid display name and leaderboard preference.",
            });
            return;
          }
          const country =
            input.country !== undefined
              ? normalizeCountry(input.country, currentSession.account.country || "US")
              : undefined;
          const preferredCurrency =
            input.preferredCurrency !== undefined
              ? normalizePreferredCurrency(input.preferredCurrency)
              : undefined;
          try {
            const updated = store.updateProfile(currentSession.id, {
              displayName: input.displayName.trim(),
              leaderboardOptIn: input.leaderboardOptIn,
              country,
              preferredCurrency,
            });
            sendJson(response, 200, {
              account: publicAccount(updated),
              balance: updated.balance,
              currency: resolveAccountCurrency(updated.account),
            });
          } catch (error) {
            const message = safeUserError(error);
            sendJson(response, 409, { error: message });
          }
          return;
        }

        if (
          request.method === "POST" &&
          url.pathname === "/api/rewards/daily"
        ) {
          const currentSession = store.get(
            cookieValue(request, SESSION_COOKIE),
          );
          if (!currentSession?.account) {
            sendJson(response, 401, {
              error: "Sign in to claim the daily demo-credit grant.",
            });
            return;
          }
          const reward = store.claimDailyReward(currentSession.id, {
            amount: DAILY_REWARD,
            day: new Date().toISOString().slice(0, 10),
          });
          if (reward.error) {
            sendJson(response, 409, { error: reward.error });
            return;
          }
          sendJson(response, 200, {
            amount: reward.amount,
            balance: reward.session.balance,
            account: publicAccount(reward.session),
            dailyRewardAvailable: false,
          });
          return;
        }

        if (request.method === "POST" && url.pathname === "/api/guest/refill") {
          const session = getOrCreateSession(request, response, store);
          if (!checkRateLimit(`guest-refill:${session.id}`)) {
            sendJson(response, 429, {
              error: "Too many demo refill requests. Please wait a moment.",
            });
            return;
          }
          if (session.account) {
            sendJson(response, 400, {
              error: "Signed-in players use Cashier Wallet or Daily Rewards to add credits.",
            });
            return;
          }
          if (session.balance >= 100) {
            sendJson(response, 409, {
              error: "Guest demo refills unlock once your demo credits drop below 100.",
            });
            return;
          }
          const updated = store.resetGuestBalance(session.id, STARTING_BALANCE);
          sendJson(response, 200, {
            balance: updated?.balance ?? STARTING_BALANCE,
            authenticated: false,
          });
          return;
        }

        if (request.method === "POST" && url.pathname === "/api/play") {
          const session = getOrCreateSession(request, response, store);
          if (!checkRateLimit(session.id)) {
            sendJson(response, 429, {
              error: "Too many requests. Please wait a moment.",
            });
            return;
          }
          const input = await readJson(request);
          const gameResponse = playForSession(store, session.id, input);
          if (gameResponse.error) {
            sendJson(response, gameResponse.status ?? 400, {
              error: gameResponse.error,
              ...(gameResponse.code ? { code: gameResponse.code } : {}),
            });
            return;
          }
          sendJson(response, 200, gameResponse);
          return;
        }

        sendJson(response, 404, { error: "API route not found." });
        return;
      }

      if (request.method !== "GET") {
        sendJson(response, 405, { error: "Method not allowed." });
        return;
      }

      if (
        url.pathname === "/table-room" ||
        url.pathname === "/table-room/" ||
        url.pathname === "/tables" ||
        url.pathname === "/tables/" ||
        url.pathname === "/client" ||
        url.pathname === "/client/"
      ) {
        const requestedGame = url.searchParams.get("game");
        const machineMap = {
          slots: "lucky",
          "fortune-slots": "lucky",
          "mechanical-slots": "lucky",
          "slots-3d": "lucky",
          lucky: "lucky",
          "lucky-slots": "lucky",
          roaring: "roaring",
          "roaring-forties": "roaring",
          aztec: "aztec",
          "aztec-temple": "aztec",
          cybervault: "cybervault",
          "cyber-vault": "cybervault",
          cosmic: "cosmic",
          "cosmic-slots": "cosmic",
          pharaoh: "pharaoh",
          "pharaoh-slots": "pharaoh",
          dragon: "dragon",
          "dragon-slots": "dragon",
          cyber: "cyber",
          "cyber-slots": "cyber",
          pirate: "pirate",
          "pirate-slots": "pirate",
          western: "western",
          "western-slots": "western",
        };
        const isMappedSlotQuery =
          typeof requestedGame === "string" &&
          (Object.prototype.hasOwnProperty.call(machineMap, requestedGame) ||
            THEMED_SLOT_IDS.includes(requestedGame) ||
            requestedGame.endsWith("-slots"));
        if (isMappedSlotQuery) {
          const target = new URL("/slots-club", "http://localhost");
          target.searchParams.set("machine", machineMap[requestedGame] || "lucky");
          if (requestedGame === "fortune-slots" || url.searchParams.get("wheel") === "1") {
            target.searchParams.set("wheel", "1");
          }
          if (url.searchParams.get("fullscreen") === "1" || url.searchParams.get("fs") === "1") {
            target.searchParams.set("fullscreen", "1");
          }
          response.writeHead(302, {
            Location: `${target.pathname}${target.search}`,
            "Cache-Control": "no-store",
          });
          response.end();
          return;
        }
      }

      if (await serveStatic(url.pathname, response)) return;
      sendJson(response, 404, { error: "Page not found." });
    } catch (error) {
      if (error.status) {
        sendJson(response, error.status, { error: error.message });
        return;
      }

      console.error("Request failed:", error);
      if (!response.headersSent) {
        sendJson(response, 500, {
          error: "An unexpected server error occurred.",
        });
      } else {
        response.end();
      }
    }
  };
}

setInterval(() => {
  const expiry = Date.now() - RATE_WINDOW_MS;
  for (const [id, requests] of rateLimits) {
    const recentRequests = requests.filter((time) => time >= expiry);
    if (recentRequests.length) rateLimits.set(id, recentRequests);
    else rateLimits.delete(id);
  }
}, RATE_WINDOW_MS).unref();
