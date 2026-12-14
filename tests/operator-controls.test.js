import test from "node:test";
import assert from "node:assert/strict";
import {
  assertGamePlayable,
  createDeal,
  createSupportTicket,
  getAdminConfig,
  getPublicLobbyConfig,
  isGameDisabled,
  reloadOperatorControlsFromDb,
  resetOperatorControlsForTest,
  reviewSupportTicket,
  setGameDisabled,
  setMaintenanceMode,
  setRuntimeMode,
  setSlotWeights,
  setWarningBanner,
  toggleDeal,
} from "../src/operator-controls.js";
import { getSlotConfiguration, resetSlotWeights } from "../src/rng/slots.js";
import { sessionStore } from "../src/session-store.js";

test("operator controls enforce per-game toggles and maintenance downtime mode", () => {
  resetOperatorControlsForTest();
  assert.equal(assertGamePlayable("roulette").ok, true);

  setGameDisabled("roulette", true);
  assert.equal(isGameDisabled("roulette"), true);
  assert.equal(assertGamePlayable("roulette").ok, false);
  assert.equal(assertGamePlayable("roulette").status, 503);
  assert.equal(assertGamePlayable("slots").ok, true);

  setMaintenanceMode({ enabled: true, title: "Downtime", message: "Server offline for upgrade" });
  assert.equal(assertGamePlayable("slots").ok, false);
  assert.equal(assertGamePlayable("slots").error, "Server offline for upgrade");

  setMaintenanceMode({ enabled: false });
  setGameDisabled("roulette", false);
  assert.equal(assertGamePlayable("roulette").ok, true);
});

test("operator controls manage warning banners, deals, support tickets, and User vs Dev mode", () => {
  resetOperatorControlsForTest();

  assert.equal(getPublicLobbyConfig().mode, "user");
  assert.throws(() => setRuntimeMode("dev"), /ALLOW_DEV_MODE=1/);

  setWarningBanner({ enabled: true, severity: "warning", text: "Demo credits only." });
  const deal = createDeal({ title: "Weekend Boost", bonusCredits: 250, description: "Extra demo credits", active: true });
  toggleDeal(deal.id, false);
  assert.equal(getPublicLobbyConfig().deals.length, 0);
  toggleDeal(deal.id, true);
  assert.equal(getPublicLobbyConfig().deals.length, 1);
  assert.equal(getPublicLobbyConfig().banner.enabled, true);

  const ticket = createSupportTicket({ email: "player@example.com", subject: "Missing spin", message: "Spin did not show" });
  assert.equal(ticket.status, "pending");
  const reviewed = reviewSupportTicket(ticket.id, { decision: "approved", response: "Confirmed in logs" });
  assert.equal(reviewed.status, "approved");
  assert.equal(reviewed.response, "Confirmed in logs");
  assert.equal(getAdminConfig().tickets.length, 1);
});

test("operator controls persist slot reel weights in SQLite across reload and ignore malformed rows", () => {
  resetOperatorControlsForTest();
  const defaults = getSlotConfiguration().weights;
  const customWeights = {
    SEVEN: 2,
    WATERMELON: 4,
    GRAPES: 6,
    ORANGE: 8,
    CHERRY: 10,
  };

  try {
    const updated = setSlotWeights(customWeights);
    assert.deepEqual(updated.weights, customWeights);

    // Invalid weights are rejected without mutating memory or persisted row
    assert.throws(() => setSlotWeights({ ...customWeights, SEVEN: 0 }), TypeError);
    assert.throws(() => setSlotWeights({ ...customWeights, CHERRY: 101 }), TypeError);
    assert.throws(() => setSlotWeights({ ...customWeights, EXTRA: 5 }), TypeError);
    const inherited = Object.assign(Object.create({ SEVEN: 2 }), {
      WATERMELON: 4,
      GRAPES: 6,
      ORANGE: 8,
      CHERRY: 10,
    });
    assert.throws(() => setSlotWeights(inherited), TypeError);

    // Simulate server restart by resetting in-memory weights and reloading from SQLite
    resetSlotWeights();
    assert.deepEqual(getSlotConfiguration().weights, defaults);

    reloadOperatorControlsFromDb();
    assert.deepEqual(getSlotConfiguration().weights, customWeights);

    // Corrupted persisted value safely falls back to defaults
    sessionStore.db
      .prepare("UPDATE operator_config SET value_json = ? WHERE key = 'slotWeights'")
      .run(JSON.stringify({ SEVEN: -5 }));
    reloadOperatorControlsFromDb();
    assert.deepEqual(getSlotConfiguration().weights, defaults);
  } finally {
    resetOperatorControlsForTest();
  }
});
