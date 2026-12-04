import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import Database from "better-sqlite3";
import { Server } from "socket.io";
import { io as createSocketClient } from "socket.io-client";
import { attachRealtime, createApp, isSameOrigin } from "../src/app.js";
import { createSessionStore } from "../src/session-store.js";
import { THEME_SYMBOLS } from "../src/rng/slots.js";

const store = createSessionStore(new Database(":memory:"));
const server = createServer(createApp(store));
const io = new Server(server, {
  serveClient: true,
  maxHttpBufferSize: 1024,
  allowRequest: (request, callback) => callback(null, isSameOrigin(request)),
});
attachRealtime(io, store);
let baseUrl;

before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => io.close(resolve));
  store.close();
});

async function createSessionCookie() {
  const stateResponse = await fetch(`${baseUrl}/api/state`);
  assert.equal(stateResponse.status, 200);
  return stateResponse.headers.get("set-cookie").split(";")[0];
}

test("POST /api/play resolves themed reels and bonus grids for roaring, aztec, and cyber", async () => {
  const cookie = await createSessionCookie();

  for (const [theme, config] of Object.entries(THEME_SYMBOLS)) {
    const allowedSymbols = new Set(Object.keys(config.symbols));
    const response = await fetch(`${baseUrl}/api/play`, {
      method: "POST",
      headers: {
        Cookie: cookie,
        Origin: baseUrl,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        game: "slots",
        bet: 1,
        theme,
        requestId: `http-theme-${theme}`,
      }),
    });

    assert.equal(response.status, 200, `Expected 200 for theme ${theme}`);
    const payload = await response.json();
    assert.equal(payload.result.theme, theme);
    assert.equal(payload.result.reels.length, 5);
    for (const column of payload.result.reels) {
      assert.equal(column.length, 3);
      for (const symbol of column) {
        assert.ok(
          allowedSymbols.has(symbol),
          `Unexpected reel symbol "${symbol}" for theme "${theme}"`,
        );
      }
    }
    for (const row of payload.result.bonusGrid) {
      for (const symbol of row) {
        assert.ok(
          allowedSymbols.has(symbol),
          `Unexpected bonus symbol "${symbol}" for theme "${theme}"`,
        );
      }
    }
  }
});

test("POST /api/play forwards theme to fortune-slots and preserves fortuneWheel", async () => {
  const cookie = await createSessionCookie();
  const allowedAztec = new Set(Object.keys(THEME_SYMBOLS.aztec.symbols));

  const response = await fetch(`${baseUrl}/api/play`, {
    method: "POST",
    headers: {
      Cookie: cookie,
      Origin: baseUrl,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      game: "fortune-slots",
      bet: 2,
      theme: "aztec",
      requestId: "http-fortune-aztec",
    }),
  });

  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.equal(payload.result.theme, "aztec");
  assert.equal(typeof payload.result.fortuneWheel.triggered, "boolean");
  assert.ok(
    payload.result.reels.flat().every((symbol) => allowedAztec.has(symbol)),
  );
});

test("POST /api/play falls back cleanly to default symbols for neon or unknown theme keys", async () => {
  const cookie = await createSessionCookie();
  const defaultSymbols = new Set([
    "SEVEN",
    "WATERMELON",
    "GRAPES",
    "ORANGE",
    "CHERRY",
  ]);

  const response = await fetch(`${baseUrl}/api/play`, {
    method: "POST",
    headers: {
      Cookie: cookie,
      Origin: baseUrl,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      game: "slots",
      bet: 1,
      theme: "neon",
      requestId: "http-theme-neon",
    }),
  });

  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.equal(payload.result.theme, undefined);
  assert.ok(
    payload.result.reels.flat().every((symbol) => defaultSymbols.has(symbol)),
  );
});

test("Socket.IO place_bet forwards theme and returns matching themed spin_result", async () => {
  const cookie = await createSessionCookie();
  const allowedCyber = new Set(Object.keys(THEME_SYMBOLS.cyber.symbols));
  const client = createSocketClient(baseUrl, {
    transports: ["websocket"],
    extraHeaders: { Cookie: cookie, Origin: baseUrl },
    reconnection: false,
  });

  try {
    await new Promise((resolve, reject) => {
      client.once("connect", resolve);
      client.once("connect_error", reject);
    });

    const spinPromise = new Promise((resolve, reject) => {
      client.once("spin_result", resolve);
      client.once("game_error", (err) => reject(new Error(err.error)));
    });

    client.emit("place_bet", {
      game: "slots",
      bet: 2,
      theme: "cyber",
      requestId: "socket-theme-cyber",
    });

    const spin = await spinPromise;
    assert.equal(spin.requestId, "socket-theme-cyber");
    assert.equal(spin.result.theme, "cyber");
    assert.equal(spin.result.reels.length, 5);
    assert.ok(
      spin.result.reels.flat().every((symbol) => allowedCyber.has(symbol)),
    );
  } finally {
    client.disconnect();
  }
});
test("serves all 9 new themed slot SVG icons with 200 OK and image/svg+xml", async () => {
  const newIcons = [
    "wild",
    "skull",
    "serpent",
    "sun",
    "jaguar",
    "byte",
    "chip",
    "crate",
    "gate",
  ];

  for (const name of newIcons) {
    const response = await fetch(`${baseUrl}/client/assets/slots/${name}.svg`);
    assert.equal(response.status, 200, `Expected 200 OK for ${name}.svg`);
    assert.match(
      response.headers.get("content-type") ?? "",
      /image\/svg\+xml/i,
      `Expected image/svg+xml Content-Type for ${name}.svg`,
    );
    const svgBody = await response.text();
    assert.match(svgBody, /<svg[\s>]/i, `Expected valid <svg> markup in ${name}.svg`);
  }
});