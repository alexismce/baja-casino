import { createHash, randomUUID } from "node:crypto";

// ============================================================
// BAJA CASINO
// Game command normalization and transaction identification
// ============================================================

const MAX_DEPTH = 32;
const MAX_KEY_LENGTH = 128;

// ------------------------------------------------------------
// Stable serialization
// ------------------------------------------------------------

export function stableSerialize(value) {
  const visited = new WeakSet();

  function serialize(input, depth = 0) {
    if (depth > MAX_DEPTH) {
      throw new RangeError("Maximum serialization depth exceeded.");
    }

    if (input === undefined || input === null) {
      return "null";
    }

    if (typeof input === "number") {
      if (!Number.isFinite(input)) {
        if (Object.is(input, Number.NaN)) {
          return JSON.stringify("NaN");
        }
        return JSON.stringify(input);
      }

      return JSON.stringify(Object.is(input, -0) ? 0 : input);
    }

    if (typeof input === "string" || typeof input === "boolean") {
      return JSON.stringify(input);
    }

    if (typeof input !== "object") {
      throw new TypeError("Unsupported command value.");
    }

    if (visited.has(input)) {
      throw new TypeError("Circular command reference.");
    }

    visited.add(input);

    try {
      if (Array.isArray(input)) {
        const items = Array.from(input, (item) => serialize(item, depth + 1));

        return `[${items.join(",")}]`;
      }

      const prototype = Object.getPrototypeOf(input);

      if (prototype !== Object.prototype && prototype !== null) {
        throw new TypeError("Only plain objects are supported.");
      }

      const keys = Object.keys(input)
        .filter((key) => input[key] !== undefined)
        .sort();

      const entries = keys.map((key) => {
        const name = JSON.stringify(key);
        const data = serialize(input[key], depth + 1);

        return `${name}:${data}`;
      });

      return `{${entries.join(",")}}`;
    } finally {
      visited.delete(input);
    }
  }

  return serialize(value);
}

// ------------------------------------------------------------
// SHA-256 command fingerprint
// ------------------------------------------------------------

export function hashCommandPayload(payload) {
  return createHash("sha256")
    .update(stableSerialize(payload), "utf8")
    .digest("hex");
}

// Alias for backwards compatibility / API surface consistency
export const hashInstantGameCommand = hashCommandPayload;

// ------------------------------------------------------------
// Trusted player and game transaction scope
// ------------------------------------------------------------

export function commandScope(context = {}) {
  const ctx = context ?? {};

  const identities = [
    ["account", ctx.accountId],
    ["account", ctx.userId],
    ["session", ctx.sessionId],
    ["guest", ctx.guestId],
    ["scope", ctx.scopeKey],
  ];

  const selected = identities.find(
    ([, value]) =>
      (typeof value === "string" && value.trim() !== "") ||
      (typeof value === "number" && Number.isSafeInteger(value)),
  );

  if (!selected) {
    return "anonymous:global";
  }

  const [identityType, identityValue] = selected;
  const game = ctx.game ?? ctx.gameId;

  // Game identifier is optional - if not provided, use anonymous scope
  // This allows guest sessions to work without a game identifier
  if (typeof game !== "string" || !game.trim()) {
    return "anonymous:global";
  }

  const cabinet = ctx.cabinetId ?? null;

  return hashCommandPayload({
    identityType,
    identityValue: String(identityValue).trim(),
    game: game.trim(),
    cabinet,
  });
}

// ------------------------------------------------------------
// Numeric normalization
// ------------------------------------------------------------

function normalizeNumber(value) {
  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new TypeError("Invalid numeric value.");
    }

    return Object.is(value, -0) ? 0 : value;
  }

  if (typeof value === "string") {
    const clean = value.trim();

    if (/^-?\d+(?:\.\d+)?$/.test(clean)) {
      const parsed = Number(clean);

      if (!Number.isFinite(parsed)) {
        throw new TypeError("Invalid numeric value.");
      }

      return Object.is(parsed, -0) ? 0 : parsed;
    }
  }

  return value;
}

// ------------------------------------------------------------
// Virtual-credit wager validation
// ------------------------------------------------------------

function normalizeWager(value, field) {
  const amount = normalizeNumber(value);

  if (!Number.isSafeInteger(amount)) {
    throw new RangeError(`${field} must be a safe integer.`);
  }

  if (amount < 0) {
    throw new RangeError(`${field} must be a non-negative integer.`);
  }

  return amount;
}

// ------------------------------------------------------------
// Boolean normalization
// ------------------------------------------------------------

function normalizeBoolean(value, field) {
  if (value === true || value === false) {
    return value;
  }

  if (value === 1 || value === "1" || value === "true") {
    return true;
  }

  if (value === 0 || value === "0" || value === "false") {
    return false;
  }

  throw new TypeError(`${field} must be a boolean.`);
}

// ------------------------------------------------------------
// Game identifier validation
// ------------------------------------------------------------

function normalizeIdentifier(value, field) {
  if (
    typeof value !== "string" ||
    !/^[a-zA-Z0-9_-]{1,100}$/.test(value.trim())
  ) {
    throw new TypeError(`Invalid ${field}.`);
  }

  return value.trim();
}

// ------------------------------------------------------------
// Unique transaction identifier
// ------------------------------------------------------------

export function createCommandId() {
  return randomUUID();
}

// ------------------------------------------------------------
// Instant game command normalization
// ------------------------------------------------------------

export function normalizeInstantGameCommand(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new TypeError("Invalid game command.");
  }

  const command = {
    game: normalizeIdentifier(input.game, "game"),
  };

  // Individual slot cabinet
  if (input.cabinetId !== undefined) {
    command.cabinetId = normalizeIdentifier(input.cabinetId, "cabinetId");
  }

  // Standard virtual-credit wager
  if (input.bet !== undefined) {
    command.bet = normalizeWager(input.bet, "bet");
  }

  // Slot payline wager
  if (input.lineBet !== undefined) {
    command.lineBet = normalizeWager(input.lineBet, "lineBet");
  }

  // Game-specific choice
  if (input.choice !== undefined) {
    command.choice = input.choice;
  }

  // Requested feature flags
  if (input.fortune !== undefined) {
    command.fortune = normalizeBoolean(input.fortune, "fortune");
  }

  if (input.useFreeSpin !== undefined) {
    command.useFreeSpin = normalizeBoolean(input.useFreeSpin, "useFreeSpin");
  }

  // Virtual-credit denomination
  if (input.currency !== undefined) {
    if (
      typeof input.currency !== "string" ||
      !/^[a-zA-Z]{2,12}$/.test(input.currency.trim())
    ) {
      throw new TypeError("Invalid currency.");
    }

    command.currency = input.currency.trim().toUpperCase();
  }

  // Support both existing transaction ID formats
  const requestId = input.requestId && input.requestId.trim()
    ? input.requestId.trim()
    : input.requestId;
  const idempotencyKey = input.idempotencyKey && input.idempotencyKey.trim()
    ? input.idempotencyKey.trim()
    : input.idempotencyKey;

  if (
    requestId !== undefined &&
    idempotencyKey !== undefined &&
    requestId !== idempotencyKey
  ) {
    throw new TypeError("Conflicting transaction identifiers.");
  }

  // Fingerprint excludes retry identifiers
  const payloadHash = hashCommandPayload(command);

  const transactionKey = requestId ?? idempotencyKey ?? payloadHash;

  if (
    typeof transactionKey !== "string" ||
    transactionKey.length < 16 ||
    transactionKey.length > MAX_KEY_LENGTH ||
    !/^[a-zA-Z0-9_-]+$/.test(transactionKey)
  ) {
    throw new TypeError("A valid transaction request ID is required.");
  }

  return {
    ...command,
    requestId: transactionKey,
    idempotencyKey: transactionKey,
    payloadHash,
  };
}
