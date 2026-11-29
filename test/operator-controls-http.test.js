import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createApp } from "../src/app.js";
import { resetOperatorControlsForTest } from "../src/operator-controls.js";

function startTestServer(handler) {
  return new Promise((resolve, reject) => {
    const server = http.createServer(handler);
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      const port = typeof addr === "object" && addr ? addr.port : 0;
      resolve({
        baseUrl: `http://127.0.0.1:${port}`,
        close: () =>
          new Promise((res, rej) => server.close((err) => (err ? rej(err) : res()))),
      });
    });
  });
}

test("HTTP integration for /api/lobby-config, POST /api/tickets, and /api/admin/controls", async () => {
  const prevToken = process.env.ADMIN_TOKEN;
  const validToken = "0123456789abcdef0123456789abcdef";
  process.env.ADMIN_TOKEN = "short-token";
  resetOperatorControlsForTest();

  const srv = await startTestServer(createApp());
  try {
    // 1. Public lobby config default state
    const cfgRes = await fetch(`${srv.baseUrl}/api/lobby-config`);
    assert.equal(cfgRes.status, 200);
    const cfgBody = await cfgRes.json();
    assert.equal(cfgBody.mode, "user");
    assert.deepEqual(cfgBody.disabledGames, []);
    assert.deepEqual(cfgBody.deals, []);

    // 2. Public ticket creation (validation + success)
    const badTicketRes = await fetch(`${srv.baseUrl}/api/tickets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject: "" }),
    });
    assert.equal(badTicketRes.status, 400);

    const okTicketRes = await fetch(`${srv.baseUrl}/api/tickets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "player@example.com",
        subject: "Roulette freeze",
        message: "Spin hung after wager",
      }),
    });
    assert.equal(okTicketRes.status, 201);
    const okTicketBody = await okTicketRes.json();
    assert.equal(okTicketBody.ticket.status, "pending");

    // 3. Admin token gating: short token -> 503, wrong token -> 401, valid token -> 200
    const disabledAdminRes = await fetch(`${srv.baseUrl}/api/admin/controls`, {
      headers: { "x-admin-token": validToken },
    });
    assert.equal(disabledAdminRes.status, 503);

    process.env.ADMIN_TOKEN = validToken;
    const unauthAdminRes = await fetch(`${srv.baseUrl}/api/admin/controls`, {
      headers: { "x-admin-token": "wrong-token" },
    });
    assert.equal(unauthAdminRes.status, 401);

    const adminHeaders = {
      "x-admin-token": validToken,
      "Content-Type": "application/json",
    };

    const getCtrlRes = await fetch(`${srv.baseUrl}/api/admin/controls`, {
      headers: { "x-admin-token": validToken },
    });
    assert.equal(getCtrlRes.status, 200);
    const ctrlState = await getCtrlRes.json();
    assert.equal(ctrlState.tickets.length, 1);

    // 4. Toggle game, banner, deal, and review ticket via admin API
    const toggleRes = await fetch(`${srv.baseUrl}/api/admin/game-toggle`, {
      method: "PUT",
      headers: adminHeaders,
      body: JSON.stringify({ game: "roulette", disabled: true }),
    });
    const toggleJson = await toggleRes.clone().json().catch(() => ({}));
    assert.equal(toggleRes.status, 200, `toggleRes JSON: ${JSON.stringify(toggleJson)}`);

    const dealRes = await fetch(`${srv.baseUrl}/api/admin/deals`, {
      method: "POST",
      headers: adminHeaders,
      body: JSON.stringify({ title: "Welcome Boost", bonusCredits: 500, active: true }),
    });
    const dealJson = await dealRes.clone().json().catch(() => ({}));
    assert.equal(dealRes.status, 201, `dealRes JSON: ${JSON.stringify(dealJson)}`);

    const reviewRes = await fetch(
      `${srv.baseUrl}/api/admin/tickets/${encodeURIComponent(okTicketBody.ticket.id)}/review`,
      {
        method: "POST",
        headers: adminHeaders,
        body: JSON.stringify({ decision: "approved", response: "Credited 500 demo chips" }),
      }
    );
    assert.equal(reviewRes.status, 200);
    const reviewBody = await reviewRes.json();
    assert.equal(reviewBody.ticket.status, "approved");

    const updatedLobbyRes = await fetch(`${srv.baseUrl}/api/lobby-config`);
    const updatedLobby = await updatedLobbyRes.json();
    assert.ok(updatedLobby.disabledGames.includes("roulette"));
    assert.equal(updatedLobby.deals.length, 1);
  } finally {
    resetOperatorControlsForTest();
    if (prevToken === undefined) delete process.env.ADMIN_TOKEN;
    else process.env.ADMIN_TOKEN = prevToken;
    await srv.close();
  }
});
