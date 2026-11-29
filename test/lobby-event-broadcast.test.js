import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { Server } from "socket.io";
import { io as ioClient } from "socket.io-client";
import { createApp, attachRealtime } from "../src/app.js";
import { sessionStore } from "../src/session-store.js";
import { resetOperatorControlsForTest } from "../src/operator-controls.js";

test("broadcasts lobby_event when an admin game toggle updates", async () => {
  const prevToken = process.env.ADMIN_TOKEN;
  const validToken = "0123456789abcdef0123456789abcdef";
  process.env.ADMIN_TOKEN = validToken;
  resetOperatorControlsForTest();

  const handler = createApp(sessionStore);
  const server = http.createServer(handler);
  const io = new Server(server, { cors: { origin: false } });
  attachRealtime(io, sessionStore);

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  const sessionId = `test-lobby-evt-${Date.now()}`;
  sessionStore.create(sessionId, 1000, new Date().toISOString());
  const cookie = `lucky_session=${sessionId}`;

  const client = ioClient(baseUrl, {
    extraHeaders: { Cookie: cookie, Origin: baseUrl },
    transports: ["websocket"],
  });

  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Timed out waiting for socket connect")), 3000);
      client.on("connect", () => {
        clearTimeout(timer);
        resolve();
      });
      client.on("connect_error", (err) => {
        clearTimeout(timer);
        reject(err);
      });
    });

    const eventPromise = new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Timed out waiting for lobby_event")), 3000);
      client.once("lobby_event", (payload) => {
        clearTimeout(timer);
        resolve(payload);
      });
    });

    const toggleRes = await fetch(`${baseUrl}/api/admin/game-toggle`, {
      method: "PUT",
      headers: {
        "x-admin-token": validToken,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ game: "roulette", disabled: true }),
    });
    const toggleBodyText = await toggleRes.text();
    assert.equal(toggleRes.status, 200, `Unexpected status ${toggleRes.status}: ${toggleBodyText}`);

    const payload = await eventPromise;
    assert.equal(payload.type, "game-toggle");
    assert.match(payload.text, /roulette/i);
    assert.ok(payload.id);
    assert.ok(payload.timestamp);
  } finally {
    client.disconnect();
    io.close();
    await new Promise((resolve) => server.close(() => resolve()));
    resetOperatorControlsForTest();
    if (prevToken === undefined) delete process.env.ADMIN_TOKEN;
    else process.env.ADMIN_TOKEN = prevToken;
  }
});

test("emits public lobby config on lobby_config_updated without admin-only fields", async () => {
  const prevToken = process.env.ADMIN_TOKEN;
  const validToken = "0123456789abcdef0123456789abcdef";
  process.env.ADMIN_TOKEN = validToken;
  resetOperatorControlsForTest();

  const handler = createApp(sessionStore);
  const server = http.createServer(handler);
  const io = new Server(server, { cors: { origin: false } });
  attachRealtime(io, sessionStore);

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  const sessionId = `test-lobby-cfg-${Date.now()}`;
  sessionStore.create(sessionId, 1000, new Date().toISOString());
  const cookie = `lucky_session=${sessionId}`;

  const client = ioClient(baseUrl, {
    extraHeaders: { Cookie: cookie, Origin: baseUrl },
    transports: ["websocket"],
  });

  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Timed out waiting for socket connect")), 3000);
      client.on("connect", () => {
        clearTimeout(timer);
        resolve();
      });
      client.on("connect_error", (err) => {
        clearTimeout(timer);
        reject(err);
      });
    });

    const configPromise = new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Timed out waiting for lobby_config_updated")), 3000);
      client.once("lobby_config_updated", (nextConfig) => {
        clearTimeout(timer);
        resolve(nextConfig);
      });
    });

    const toggleRes = await fetch(`${baseUrl}/api/admin/game-toggle`, {
      method: "PUT",
      headers: {
        "x-admin-token": validToken,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ game: "roulette", disabled: true }),
    });
    const toggleBodyText = await toggleRes.text();
    assert.equal(toggleRes.status, 200, `Unexpected status ${toggleRes.status}: ${toggleBodyText}`);

    const nextConfig = await configPromise;
    assert.equal(typeof nextConfig, "object");
    assert.ok(Array.isArray(nextConfig.disabledGames));
    assert.ok(nextConfig.disabledGames.includes("roulette"));
    assert.equal("tickets" in nextConfig, false);
    assert.equal("devMode" in nextConfig, false);
  } finally {
    client.disconnect();
    io.close();
    await new Promise((resolve) => server.close(() => resolve()));
    resetOperatorControlsForTest();
    if (prevToken === undefined) delete process.env.ADMIN_TOKEN;
    else process.env.ADMIN_TOKEN = prevToken;
  }
});
