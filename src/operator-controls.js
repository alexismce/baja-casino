const KNOWN_GAMES = ["slots", "fortune-slots", "blackjack", "poker", "roulette", "coin", "dice"];

function createInitialState() {
  return {
    mode: "user", // Always default to "user"; "dev" requires explicit dev/test opt-in
    maintenance: {
      enabled: false,
      title: "Scheduled Server Maintenance",
      message: "We are updating the game server. Please check back shortly.",
      estimatedReturn: "",
    },
    disabledGames: [],
    banner: {
      enabled: false,
      severity: "info", // "info" | "warning" | "critical"
      text: "",
    },
    deals: [],
    tickets: [],
  };
}

let state = createInitialState();
let nextDealId = 1;
let nextTicketId = 1;

export function isDevModeEnabled() {
  return state.mode === "dev" && process.env.ALLOW_DEV_MODE === "1";
}

export function getPublicLobbyConfig() {
  return {
    mode: isDevModeEnabled() ? "dev" : "user",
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

export function isGameDisabled(game) {
  return state.disabledGames.includes(String(game || "").toLowerCase());
}

export function assertGamePlayable(game) {
  if (state.maintenance.enabled) {
    return { ok: false, status: 503, error: state.maintenance.message || "Server is currently in maintenance mode." };
  }
  if (isGameDisabled(game)) {
    return { ok: false, status: 503, error: `${game} is temporarily disabled by an operator.` };
  }
  return { ok: true };
}

export function setGameDisabled(game, disabled) {
  const normalized = String(game || "").toLowerCase();
  if (!KNOWN_GAMES.includes(normalized)) {
    throw new Error(`Unknown game "${game}".`);
  }
  const set = new Set(state.disabledGames);
  if (Boolean(disabled)) set.add(normalized);
  else set.delete(normalized);
  state.disabledGames = [...set];
  return [...state.disabledGames];
}

export function setMaintenanceMode({ enabled, title, message, estimatedReturn } = {}) {
  state.maintenance = {
    enabled: typeof enabled === "boolean" ? enabled : state.maintenance.enabled,
    title: typeof title === "string" && title.trim() ? title.trim().slice(0, 100) : state.maintenance.title,
    message: typeof message === "string" && message.trim() ? message.trim().slice(0, 300) : state.maintenance.message,
    estimatedReturn: typeof estimatedReturn === "string" ? estimatedReturn.trim().slice(0, 80) : state.maintenance.estimatedReturn,
  };
  return { ...state.maintenance };
}

export function setWarningBanner({ enabled, severity, text } = {}) {
  const allowedSeverity = new Set(["info", "warning", "critical"]);
  const nextSeverity = allowedSeverity.has(severity) ? severity : state.banner.severity;
  state.banner = {
    enabled: typeof enabled === "boolean" ? enabled : state.banner.enabled,
    severity: nextSeverity,
    text: typeof text === "string" ? text.trim().slice(0, 240) : state.banner.text,
  };
  return { ...state.banner };
}

export function setRuntimeMode(requestedMode) {
  if (requestedMode === "user") {
    state.mode = "user";
    return state.mode;
  }
  if (requestedMode === "dev") {
    if (process.env.ALLOW_DEV_MODE !== "1") {
      throw new Error("Dev mode is disabled unless ALLOW_DEV_MODE=1 is set on the server.");
    }
    state.mode = "dev";
    return state.mode;
  }
  throw new Error('Mode must be "user" or "dev".');
}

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
  return deal;
}

export function toggleDeal(id, active) {
  const deal = state.deals.find((item) => item.id === id);
  if (!deal) throw new Error("Deal not found.");
  deal.active = Boolean(active);
  return deal;
}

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
  return ticket;
}

export function reviewSupportTicket(id, { decision, response = "" }) {
  const ticket = state.tickets.find((item) => item.id === id);
  if (!ticket) throw new Error("Support ticket not found.");
  if (!["approved", "denied"].includes(decision)) {
    throw new Error('Decision must be "approved" or "denied".');
  }
  ticket.status = decision;
  ticket.response = String(response || "").trim().slice(0, 600);
  ticket.updatedAt = new Date().toISOString();
  return ticket;
}

export function resetOperatorControlsForTest() {
  state = createInitialState();
  nextDealId = 1;
  nextTicketId = 1;
}
