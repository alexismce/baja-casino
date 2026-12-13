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
