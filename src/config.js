// Application-wide configuration constants.
//
// Centralizing these values here keeps the composition root (src/app.js) thin
// and lets the HTTP/Socket.IO handlers declare exactly the configuration they
// need through dependency injection instead of reaching into module-level
// module state.

export const SESSION_COOKIE = "lucky_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;
export const STARTING_BALANCE = 1000;
export const MAX_BET = 100;
export const RATE_WINDOW_MS = 10_000;
export const RATE_LIMIT = 20;
export const DAILY_REWARD = 100;

export const ACHIEVEMENTS = {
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

/**
 * Production environment validation.
 *
 * In NODE_ENV=production the server requires SESSION_SECRET and ADMIN_TOKEN
 * to be configured with at least 32 characters each. Seeded demo admin
 * accounts are disabled, and the simulated demo wallet is gated behind
 * ENABLE_DEMO_WALLET=true.
 */
export const REQUIRED_ENV_VARS = ["SESSION_SECRET", "ADMIN_TOKEN"];
export const MIN_ENV_VAR_LENGTH = 32;

/**
 * Validates required production environment variables.
 * @returns {Array<{name: string, missing: boolean, tooShort: boolean}>}
 */
export function validateProductionEnv() {
  const problems = [];
  for (const name of REQUIRED_ENV_VARS) {
    const value = process.env[name];
    if (!value || value.length < MIN_ENV_VAR_LENGTH) {
      problems.push({
        name,
        missing: !value,
        tooShort: Boolean(value) && value.length < MIN_ENV_VAR_LENGTH,
      });
    }
  }
  return problems;
}

/**
 * Returns true when the simulated demo wallet is explicitly enabled.
 */
export function isDemoWalletEnabled() {
  return process.env.ENABLE_DEMO_WALLET === "true";
}

/**
 * Returns true when seeded demo admin accounts should be disabled (production).
 */
export function isDemoAccountsDisabled() {
  return process.env.NODE_ENV === "production";
}

/**
 * Returns true when the request should be treated as arriving via HTTPS
 * (trusted proxy: Railway / Cloudflare).
 */
export function isTrustedProxy(request) {
  // Direct TLS detection via socket encryption - most reliable signal,
  // cannot be spoofed by public clients.
  if (request.socket.encrypted) {
    return true;
  }
  // X-Forwarded-For alone does NOT imply a trusted proxy;
  // it can be trivially spoofed by public clients.
  // x-forwarded-proto alone does NOT establish HTTPS.
  // Only the intended Cloudflare → Railway → Node topology is trusted.
  return false;
}
