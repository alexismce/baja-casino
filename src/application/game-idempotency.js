import { createHash } from "node:crypto";

export function normalizeInstantGameCommand(input) {
  const command = {
    game: input?.game ?? input?.gameId,
  };
  if (input?.bet !== undefined) command.bet = input.bet;
  const hasIdempotencyKey = input?.idempotencyKey !== undefined || input?.requestId !== undefined;
  if (hasIdempotencyKey) command.idempotencyKey = input?.idempotencyKey ?? input?.requestId;
  if (input?.choice !== undefined) command.choice = input.choice;
  if (input?.fortune !== undefined) command.fortune = Boolean(input.fortune);
  if (input?.useFreeSpin !== undefined) command.useFreeSpin = Boolean(input.useFreeSpin);
  if (input?.currency !== undefined && input?.currency !== null) command.currency = String(input.currency).toUpperCase();
  return command;
}

export function stableSerialize(value) {
  if (Array.isArray(value)) return `[${value.map(stableSerialize).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${stableSerialize(value[key])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

export function hashInstantGameCommand(input) {
  return createHash("sha256")
    .update(stableSerialize(normalizeInstantGameCommand(input)))
    .digest("hex");
}

export function commandScope(session) {
  return session.userId ? `user:${session.userId}` : `session:${session.id}`;
}
