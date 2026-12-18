/// <reference types="node" />

import { isDemoAccountsDisabled } from "./config.js";
import { sessionStore } from "./session-store.js";
import { publish } from "./events.js";
import { resetSlotWeights, updateSlotWeights } from "./rng/slots.js";

/**
 * @typedef {Object} OperatorState
 * @property {"user" | "dev"} mode
 * @property {{ enabled: boolean, title: string, message: string, estimatedReturn: string }} maintenance
 * @property {string[]} disabledGames
 * @property {{ enabled: boolean, severity: "info" | "warning" | "critical", text: string }} banner
 * @property {Deal[]} deals
 * @property {Ticket[]} tickets
 */

/**
 * @typedef {Object} Deal
 * @property {string} id
 * @property {string} title
 * @property {number} bonusCredits
 * @property {string} description
 * @property {boolean} active
 * @property {string} createdAt
 */

/**
 * @typedef {Object} Ticket
 * @property {string} id
 * @property {string} email
 * @property {string} subject
 * @property {string} message
 * @property {string} status
 * @property {string} response
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @returns {OperatorState}
 */
const KNOWN_GAMES = [
  "slots",
  "fortune-slots",
  "cosmic-slots",
  "pharaoh-slots",
  "dragon-slots",
  "cyber-slots",
  "pirate-slots",
  "western-slots",
  "roaring-forties",
  "aztec-temple",
  "cyber-vault",
  "neon-royale",
  "lounge-vault-777",
  "jungle-slots",
  "norse-slots",
  "blackjack",
  "baccarat",
  "poker",
  "threecard",
  "roulette",
  "craps",
  "coin",
  "dice",
  "crash",
  "plinko",
  "mines",
  "wheel",
  "scratch",
];

function createInitialState() {
  return {
    mode: /** @type {"user" | "dev"} */ ("user"), // Always default to "user"; "dev" requires explicit dev/test opt-in
    maintenance: {
      enabled: false,
      title: "Scheduled Server Maintenance",
      message: "We are updating the game server. Please check back shortly.",
      estimatedReturn: "",
    },
    disabledGames: /** @type {string[]} */ ([]),
    banner: {
      enabled: false,
      severity: /** @type {"info" | "warning" | "critical"} */ ("info"), // "info" | "warning" | "critical"
      text: "",
    },
    deals: /** @type {OperatorState["deals"]} */ ([]),
    tickets: /** @type {OperatorState["tickets"]} */ ([]),
  };
}

/** @type {OperatorState} */
let state = createInitialState();
let nextDealId = 1;
let nextTicketId = 1;

export function isDevModeEnabled() {
  return state.mode === "dev" && process.env.ALLOW_DEV_MODE === "1";
}

export function getPublicLobbyConfig() {
  return {
    mode: isDevModeEnabled() ? "dev" : "user",
    demoAccountsEnabled: !isDemoAccountsDisabled(),
    maintenance: { ...state.maintenance },
    disabledGames: [...state.disabledGames],
    banner: { ...state.banner },
    deals: state.deals.filter((d) => d.active),
  };
}

export function getAdminConfig() {
  return {
    mode: state.mode,
    devModeAllowed: process.env.ALLOW_DEV_MODE === "1",
    maintenance: { ...state.maintenance },
    disabledGames: [...state.disabledGames],
    knownGames: [...KNOWN_GAMES],
    banner: { ...state.banner },
    deals: [...state.deals],
    tickets: [...state.tickets],
  };
}

/** @param {string} game */
export function isGameDisabled(game) {
  return state.disabledGames.includes(String(game || "").toLowerCase());
}

/** @param {string} game */
export function assertGamePlayable(game) {
  if (state.maintenance.enabled) {
    return { ok: false, status: 503, error: state.maintenance.message || "Server is currently in maintenance mode." };
  }
  if (isGameDisabled(game)) {
    return { ok: false, status: 503, error: `${game} is temporarily disabled by an operator.` };
  }
  return { ok: true };
}

/** @param {string} game @param {boolean} disabled */
export function setGameDisabled(game, disabled) {
  const normalized = String(game || "").toLowerCase();
  if (!KNOWN_GAMES.includes(normalized)) {
    throw new Error(`Unknown game "${game}".`);
  }
  const set = new Set(state.disabledGames);
  if (Boolean(disabled)) set.add(normalized);
  else set.delete(normalized);
  state.disabledGames = [...set];
  saveConfigKey("disabledGames", state.disabledGames);
  publish(
    /** @type {{ type: string, text: string, severity: string, game: string }} */ ({
      type: "operator",
      text: `Game ${disabled ? "disabled" : "enabled"}: ${normalized}`,
      severity: "info",
      game: normalized,
    }),
  );
  return [...state.disabledGames];
}

/** @param {{ enabled?: boolean, title?: string, message?: string, estimatedReturn?: string }} options */
export function setMaintenanceMode({ enabled, title, message, estimatedReturn } = {}) {
  state.maintenance = {
    enabled: typeof enabled === "boolean" ? enabled : state.maintenance.enabled,
    title: typeof title === "string" && title.trim() ? title.trim().slice(0, 100) : state.maintenance.title,
    message: typeof message === "string" && message.trim() ? message.trim().slice(0, 300) : state.maintenance.message,
    estimatedReturn: typeof estimatedReturn === "string" ? estimatedReturn.trim().slice(0, 80) : state.maintenance.estimatedReturn,
  };
  saveConfigKey("maintenance", state.maintenance);
  publish(
    /** @type {{ type: string, text: string, severity: string }} */ ({
      type: "maintenance",
      text: `Maintenance mode ${state.maintenance.enabled ? "enabled" : "disabled"}`,
      severity: state.maintenance.enabled ? "warning" : "info",
    }),
  );
  return { ...state.maintenance };
}

/** @param {{ enabled?: boolean, severity?: "info" | "warning" | "critical", text?: string }} options */
export function setWarningBanner({ enabled, severity, text } = {}) {
  const allowedSeverity = new Set(["info", "warning", "critical"]);
  const nextSeverity = (severity && allowedSeverity.has(severity)) ? severity : state.banner.severity;
  state.banner = {
    enabled: typeof enabled === "boolean" ? enabled : state.banner.enabled,
    severity: nextSeverity,
    text: typeof text === "string" ? text.trim().slice(0, 240) : state.banner.text,
  };
  saveConfigKey("banner", state.banner);
  publish(
    /** @type {{ type: string, text: string, severity: string }} */ ({
      type: "banner",
      text: state.banner.enabled ? state.banner.text : "Banner cleared",
      severity: state.banner.severity,
    }),
  );
  return { ...state.banner };
}

/** @param {string} requestedMode */
export function setRuntimeMode(requestedMode) {
  if (requestedMode === "user") {
    state.mode = "user";
    saveConfigKey("mode", state.mode);
    return state.mode;
  }
  if (requestedMode === "dev") {
    if (process.env.ALLOW_DEV_MODE !== "1") {
      throw new Error("Dev mode is disabled unless ALLOW_DEV_MODE=1 is set on the server.");
    }
    state.mode = "dev";
    saveConfigKey("mode", state.mode);
    return state.mode;
  }
  throw new Error('Mode must be "user" or "dev".');
}

/** @param {Record<string, number>} weights */
export function setSlotWeights(weights) {
  const updated = updateSlotWeights(weights);
  saveConfigKey("slotWeights", updated.weights);
  publish(
    /** @type {{ type: string, text: string, severity: string, game: string }} */ ({
      type: "operator",
      text: "Slot reel weights updated.",
      severity: "info",
      game: "slots",
    }),
  );
  return updated;
}

function getDb() {
  const store = /** @type {{ db: { open?: boolean; exec: (sql: string) => unknown; prepare: (sql: string) => { all: () => unknown[]; run: (...args: any[]) => unknown } } | undefined }} */ (
    /** @type {unknown} */ (sessionStore)
  );
  const db = store?.db;
  return db && db.open !== false && typeof db.exec === "function" ? db : null;
}

function ensureOperatorTables() {
  const db = getDb();
  if (!db) return;
  db.exec(`
    CREATE TABLE IF NOT EXISTS operator_config (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS operator_deals (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      bonus_credits INTEGER NOT NULL,
      description TEXT NOT NULL,
      active INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS support_tickets (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL,
      response TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

let pgWriteQueue = Promise.resolve();

function getAsyncOperatorStore() {
  const store = /** @type {any} */ (sessionStore);
  if (
    store?._async === true &&
    typeof store.loadOperatorControls === "function" &&
    typeof store.saveOperatorConfigKey === "function"
  ) {
    return store;
  }
  return null;
}

/** @param {() => Promise<unknown>} task */
function enqueuePgWrite(task) {
  pgWriteQueue = pgWriteQueue
    .then(() => task())
    .catch((err) => {
      console.warn("Operator control persistence failed:", err?.message || err);
    });
}

/** @param {string} key @param {unknown} value */
function saveConfigKey(key, value) {
  const serialized = JSON.stringify(value);
  const db = getDb();
  if (db) {
    ensureOperatorTables();
    db.prepare(`
      INSERT INTO operator_config (key, value_json, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at
    `).run(key, serialized, new Date().toISOString());
    return;
  }
  const asyncStore = getAsyncOperatorStore();
  if (asyncStore) {
    enqueuePgWrite(() => asyncStore.saveOperatorConfigKey(key, serialized, Date.now()));
  }
}

/** @param {Deal} deal */
function upsertDealRow(deal) {
  const db = getDb();
  if (db) {
    ensureOperatorTables();
    db.prepare(`
      INSERT INTO operator_deals (id, title, bonus_credits, description, active, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        title = excluded.title,
        bonus_credits = excluded.bonus_credits,
        description = excluded.description,
        active = excluded.active
    `).run(deal.id, deal.title, deal.bonusCredits, deal.description, deal.active ? 1 : 0, deal.createdAt);
    return;
  }
  const asyncStore = getAsyncOperatorStore();
  if (asyncStore) {
    enqueuePgWrite(() => asyncStore.upsertOperatorDeal(deal));
  }
}

/** @param {Ticket} ticket */
function upsertTicketRow(ticket) {
  const db = getDb();
  if (db) {
    ensureOperatorTables();
    db.prepare(`
      INSERT INTO support_tickets (id, email, subject, message, status, response, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        status = excluded.status,
        response = excluded.response,
        updated_at = excluded.updated_at
    `).run(
      ticket.id,
      ticket.email,
      ticket.subject,
      ticket.message,
      ticket.status,
      ticket.response,
      ticket.createdAt,
      ticket.updatedAt
    );
    return;
  }
  const asyncStore = getAsyncOperatorStore();
  if (asyncStore) {
    enqueuePgWrite(() => asyncStore.upsertSupportTicket(ticket));
  }
}

/**
 * @param {{ configRows?: { key: string, value_json: string }[], deals?: Deal[], tickets?: Ticket[] }} rows
 */
function applyHydratedRows({ configRows = [], deals = [], tickets = [] }) {
  const initial = createInitialState();
  let hasPersistedSlotWeights = false;
  for (const row of configRows) {
    try {
      const parsed = JSON.parse(row.value_json);
      if (row.key === "mode" && (parsed === "user" || parsed === "dev")) {
        initial.mode = parsed;
      } else if (row.key === "maintenance" && parsed && typeof parsed === "object") {
        initial.maintenance = { ...initial.maintenance, ...parsed };
      } else if (row.key === "disabledGames" && Array.isArray(parsed)) {
        initial.disabledGames = parsed.filter((g) => KNOWN_GAMES.includes(g));
      } else if (row.key === "banner" && parsed && typeof parsed === "object") {
        initial.banner = { ...initial.banner, ...parsed };
      } else if (row.key === "slotWeights" && parsed && typeof parsed === "object") {
        updateSlotWeights(parsed);
        hasPersistedSlotWeights = true;
      }
    } catch {
      // Ignore malformed config row
    }
  }
  if (!hasPersistedSlotWeights) {
    resetSlotWeights();
  }

  initial.deals = deals;
  initial.tickets = tickets;
  state = initial;
  const maxDealNum = initial.deals.reduce((max, d) => {
    const n = Number(String(d.id || "").replace(/^deal_/, ""));
    return Number.isFinite(n) && n > max ? n : max;
  }, 0);
  const maxTicketNum = initial.tickets.reduce((max, t) => {
    const n = Number(String(t.id || "").replace(/^tkt_/, ""));
    return Number.isFinite(n) && n > max ? n : max;
  }, 0);
  nextDealId = maxDealNum + 1;
  nextTicketId = maxTicketNum + 1;
}

function hydrateFromDb() {
  const db = getDb();
  if (!db) return;
  ensureOperatorTables();

  const configRows = /** @type {{ key: string, value_json: string }[]} */ (
    db.prepare("SELECT key, value_json FROM operator_config").all()
  );

  const deals = db.prepare(
    "SELECT id, title, bonus_credits, description, active, created_at FROM operator_deals ORDER BY created_at DESC, id DESC"
  ).all().map(
    /** @param {any} r */
    (r) => ({
      id: r.id,
      title: r.title,
      bonusCredits: Number(r.bonus_credits) || 0,
      description: r.description || "",
      active: Boolean(r.active),
      createdAt: r.created_at,
    }),
  );

  const tickets = db.prepare(
    "SELECT id, email, subject, message, status, response, created_at, updated_at FROM support_tickets ORDER BY created_at DESC, id DESC"
  ).all().map(
    /** @param {any} r */
    (r) => ({
      id: r.id,
      email: r.email || "",
      subject: r.subject,
      message: r.message,
      status: r.status || "pending",
      response: r.response || "",
      createdAt: r.created_at,
      updatedAt: r.updated_at || r.created_at,
    }),
  );

  applyHydratedRows({ configRows, deals, tickets });
}

hydrateFromDb();

export async function initOperatorControls() {
  const db = getDb();
  if (db) {
    hydrateFromDb();
    return getAdminConfig();
  }
  const asyncStore = getAsyncOperatorStore();
  if (asyncStore) {
    const loaded = await asyncStore.loadOperatorControls();
    if (getDb()) {
      hydrateFromDb();
    } else if (loaded && typeof loaded === "object") {
      applyHydratedRows(loaded);
    }
  }
  return getAdminConfig();
}

export function reloadOperatorControlsFromDb() {
  hydrateFromDb();
  return getAdminConfig();
}

/** @param {{ title: string, bonusCredits?: number, description?: string, active?: boolean }} options */
export function createDeal({ title, bonusCredits = 0, description = "", active = true }) {
  const cleanTitle = String(title || "").trim();
  const cleanBonus = Number(bonusCredits);
  if (!cleanTitle) throw new Error("Deal title is required.");
  if (!Number.isInteger(cleanBonus) || cleanBonus < 0 || cleanBonus > 100000) {
    throw new Error("Bonus credits must be an integer between 0 and 100,000.");
  }
  const deal = {
    id: `deal_${nextDealId++}`,
    title: cleanTitle.slice(0, 80),
    bonusCredits: cleanBonus,
    description: String(description || "").trim().slice(0, 200),
    active: Boolean(active),
    createdAt: new Date().toISOString(),
  };
  state.deals.unshift(deal);
  upsertDealRow(deal);
  publish(
    /** @type {{ type: string, text: string, severity: string }} */ ({
      type: "deal",
      text: `Promo deal created: ${deal.title} (+${deal.bonusCredits} credits)`,
      severity: "info",
    }),
  );
  return deal;
}

/** @param {string} id @param {boolean} active */
export function toggleDeal(id, active) {
  const deal = state.deals.find((item) => item.id === id);
  if (!deal) throw new Error("Deal not found.");
  deal.active = Boolean(active);
  upsertDealRow(deal);
  publish(
    /** @type {{ type: string, text: string, severity: string }} */ ({
      type: "deal",
      text: `Promo deal ${deal.active ? "activated" : "paused"}: ${deal.title}`,
      severity: "info",
    }),
  );
  return deal;
}

/** @param {{ email?: string, subject: string, message: string }} options */
export function createSupportTicket({ email = "", subject, message }) {
  const cleanSubject = String(subject || "").trim();
  const cleanMessage = String(message || "").trim();
  if (!cleanSubject || !cleanMessage) {
    throw new Error("Ticket subject and message are required.");
  }
  const ticket = {
    id: `tkt_${nextTicketId++}`,
    email: String(email || "").trim().slice(0, 120),
    subject: cleanSubject.slice(0, 120),
    message: cleanMessage.slice(0, 600),
    status: "pending", // "pending" | "approved" | "denied"
    response: "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  state.tickets.unshift(ticket);
  upsertTicketRow(ticket);
  publish(
    /** @type {{ type: string, text: string, severity: string }} */ ({
      type: "ticket",
      text: `Support ticket ${ticket.id} submitted: ${ticket.subject}`,
      severity: "info",
    }),
  );
  return ticket;
}

/** @param {string} id @param {{ decision: "approved" | "denied", response?: string }} options */
export function reviewSupportTicket(id, { decision, response = "" }) {
  const ticket = state.tickets.find((item) => item.id === id);
  if (!ticket) throw new Error("Support ticket not found.");
  if (!["approved", "denied"].includes(decision)) {
    throw new Error('Decision must be "approved" or "denied".');
  }
  ticket.status = decision;
  ticket.response = String(response || "").trim().slice(0, 600);
  ticket.updatedAt = new Date().toISOString();
  upsertTicketRow(ticket);
  publish(
    /** @type {{ type: string, text: string, severity: string }} */ ({
      type: "ticket",
      text: `Support ticket ${ticket.id} ${decision}`,
      severity: "info",
    }),
  );
  return ticket;
}

export function resetOperatorControlsForTest() {
  state = createInitialState();
  nextDealId = 1;
  nextTicketId = 1;
  resetSlotWeights();
  const db = getDb();
  if (db) {
    ensureOperatorTables();
    db.exec("DELETE FROM operator_config; DELETE FROM operator_deals; DELETE FROM support_tickets;");
    return;
  }
  const asyncStore = getAsyncOperatorStore();
  if (asyncStore && typeof asyncStore.clearOperatorControls === "function") {
    enqueuePgWrite(() => asyncStore.clearOperatorControls());
  }
}
