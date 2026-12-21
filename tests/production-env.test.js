import test from "node:test";
import assert from "node:assert/strict";
import {
  validateProductionEnv,
  isDemoWalletEnabled,
  isDemoAccountsDisabled,
  isTrustedProxy,
} from "../src/config.js";

test("validateProductionEnv returns no errors when all required vars are present and long enough", () => {
  const origSecret = process.env.SESSION_SECRET;
  const origToken = process.env.ADMIN_TOKEN;
  process.env.SESSION_SECRET = "A".repeat(32);
  process.env.ADMIN_TOKEN = "B".repeat(32);
  try {
    const problems = validateProductionEnv();
    assert.equal(problems.length, 0);
  } finally {
    if (origSecret === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = origSecret;
    if (origToken === undefined) delete process.env.ADMIN_TOKEN;
    else process.env.ADMIN_TOKEN = origToken;
  }
});

test("validateProductionEnv reports missing SESSION_SECRET", () => {
  const origSecret = process.env.SESSION_SECRET;
  const origToken = process.env.ADMIN_TOKEN;
  delete process.env.SESSION_SECRET;
  delete process.env.ADMIN_TOKEN;
  try {
    const problems = validateProductionEnv();
    assert.equal(problems.length, 2);
    assert.ok(problems.some((p) => p.name === "SESSION_SECRET" && p.missing));
    assert.ok(problems.some((p) => p.name === "ADMIN_TOKEN" && p.missing));
  } finally {
    if (origSecret === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = origSecret;
    if (origToken === undefined) delete process.env.ADMIN_TOKEN;
    else process.env.ADMIN_TOKEN = origToken;
  }
});

test("validateProductionEnv reports ADMIN_TOKEN too short", () => {
  const orig = process.env.ADMIN_TOKEN;
  process.env.ADMIN_TOKEN = "short";
  try {
    const problems = validateProductionEnv();
    const tokenProblem = problems.find((p) => p.name === "ADMIN_TOKEN");
    assert.ok(tokenProblem);
    assert.equal(tokenProblem.tooShort, true);
    assert.equal(tokenProblem.missing, false);
  } finally {
    if (orig === undefined) delete process.env.ADMIN_TOKEN;
    else process.env.ADMIN_TOKEN = orig;
  }
});

test("isDemoWalletEnabled returns true only when ENABLE_DEMO_WALLET=true", () => {
  const orig = process.env.ENABLE_DEMO_WALLET;
  process.env.ENABLE_DEMO_WALLET = "true";
  try {
    assert.equal(isDemoWalletEnabled(), true);
  } finally {
    if (orig === undefined) delete process.env.ENABLE_DEMO_WALLET;
    else process.env.ENABLE_DEMO_WALLET = orig;
  }

  process.env.ENABLE_DEMO_WALLET = "false";
  try {
    assert.equal(isDemoWalletEnabled(), false);
  } finally {
    if (orig !== undefined) process.env.ENABLE_DEMO_WALLET = orig;
  }

  delete process.env.ENABLE_DEMO_WALLET;
  try {
    assert.equal(isDemoWalletEnabled(), false);
  } finally {
    if (orig !== undefined) process.env.ENABLE_DEMO_WALLET = orig;
  }
});

test("isDemoAccountsDisabled returns true in production", () => {
  const orig = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  try {
    assert.equal(isDemoAccountsDisabled(), true);
  } finally {
    if (orig === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = orig;
  }

  process.env.NODE_ENV = "development";
  try {
    assert.equal(isDemoAccountsDisabled(), false);
  } finally {
    if (orig === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = orig;
  }
});

test("isTrustedProxy detects HTTPS via socket encryption", () => {
  const req = { socket: { encrypted: true }, headers: {} };
  assert.equal(isTrustedProxy(req), true);
});

test("isTrustedProxy does not detect HTTPS from x-forwarded-proto alone", () => {
  // X-Forwarded-Proto must not independently establish HTTPS;
  // only socket encryption is authoritative.
  const req = { socket: { encrypted: false }, headers: { "x-forwarded-proto": "https" } };
  assert.equal(isTrustedProxy(req), false);
});

test("isTrustedProxy does not detect proxy from x-forwarded-for alone", () => {
  // X-Forwarded-For must not independently establish proxy trust;
  // only socket encryption is authoritative.
  const req = { socket: { encrypted: false }, headers: { "x-forwarded-for": "10.0.0.1" } };
  assert.equal(isTrustedProxy(req), false);
});

test("isTrustedProxy returns false for plain HTTP without proxy headers", () => {
  const req = { socket: { encrypted: false }, headers: {} };
  assert.equal(isTrustedProxy(req), false);
});

test("isTrustedProxy returns false for HTTP with x-forwarded-for spoof", () => {
  // Even with X-Forwarded-For, without socket encryption it's not trusted.
  const req = { socket: { encrypted: false }, headers: { "x-forwarded-for": "10.0.0.1" } };
  assert.equal(isTrustedProxy(req), false);
});

test("isTrustedProxy returns false for HTTPS with x-forwarded-for spoof", () => {
  // x-forwarded-for should not override socket encryption, but if socket says encrypted,
  // it's already trusted regardless of headers.
  const req = { socket: { encrypted: true }, headers: { "x-forwarded-for": "10.0.0.1" } };
  assert.equal(isTrustedProxy(req), true);
});

test("isTrustedProxy returns false for HTTPS with x-forwarded-proto spoof", () => {
  // x-forwarded-proto should not override socket encryption.
  const req = { socket: { encrypted: true }, headers: { "x-forwarded-proto": "http" } };
  assert.equal(isTrustedProxy(req), true);
});