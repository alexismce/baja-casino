/**
 * In-memory events bus for the Lucky Lounge demo.
 *
 * Provides a publish/subscribe channel for server-side events (game results,
 * operator actions, lobby announcements) with a bounded replay history so
 * late-joining clients can catch up. Persistence is intentionally in-memory
 * only, matching the operator-controls pattern; events vanish on restart.
 */
const MAX_HISTORY = 256;

const subscribers = new Set();
const history = [];

function publish({ type, text, severity = "info", game, balance } = {}) {
  const event = {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type: String(type || "update"),
    text: String(text || ""),
    severity: String(severity || "info"),
    timestamp: new Date().toISOString(),
    ...(game ? { game } : {}),
    ...(typeof balance === "number" ? { balance } : {}),
  };

  history.push(event);
  if (history.length > MAX_HISTORY) history.shift();

  const payload = { ...event };
  for (const subscriber of subscribers) {
    try {
      subscriber(payload);
    } catch {
      // A subscriber must never break the publisher.
    }
  }

  return event;
}

function subscribe(callback) {
  if (typeof callback !== "function") {
    throw new Error("Event subscriber must be a function.");
  }
  subscribers.add(callback);
  return function unsubscribe() {
    subscribers.delete(callback);
  };
}

function getEvents() {
  return history.slice();
}

function clearEvents() {
  history.length = 0;
  subscribers.clear();
}

export { publish, subscribe, getEvents, clearEvents };
