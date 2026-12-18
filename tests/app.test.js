import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import vm from "node:vm";
import Database from "better-sqlite3";
import { Server } from "socket.io";
import { io as createSocketClient } from "socket.io-client";
import { attachRealtime, createApp, isSameOrigin } from "../src/app.js";
import { resetOperatorControlsForTest } from "../src/operator-controls.js";
import { createSessionStore } from "../src/session-store.js";

const store = createSessionStore(new Database(":memory:"));
const server = createServer(createApp(store));
const io = new Server(server, {
  serveClient: true,
  maxHttpBufferSize: 1024,
  allowRequest: (request, callback) => callback(null, isSameOrigin(request)),
});
attachRealtime(io, store);
let baseUrl;

function waitForSocketEvent(client, events) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error(`Timed out waiting for ${events.join(" or ")}.`));
    }, 5000);
    const handlers = new Map();
    const cleanup = () => {
      clearTimeout(timeout);
      for (const [event, handler] of handlers) client.off(event, handler);
    };

    for (const event of events) {
      const handler = (data) => {
        cleanup();
        resolve({ event, data });
      };
      handlers.set(event, handler);
      client.once(event, handler);
    }
  });
}

before(async () => {
  resetOperatorControlsForTest();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  resetOperatorControlsForTest();
  await new Promise((resolve) => io.close(resolve));
  store.close();
});

test("serves the separated lounge, table room, and slots club with virtual-credit session", async () => {
  const page = await fetch(baseUrl);
  assert.equal(page.status, 200);
  assert.match(
    page.headers.get("content-security-policy"),
    /default-src 'self'/,
  );
  assert.match(
    page.headers.get("content-security-policy"),
    /img-src 'self' data: blob:/,
  );
  const landingHtml = await page.text();
  assert.match(landingHtml, /Virtual credits only/);
  assert.match(landingHtml, /class="premium-theme auth-loading"/);
  assert.doesNotMatch(landingHtml, /player@luckylounge\.demo|DemoPlayer!2026|fill-demo-account/);
  assert.doesNotMatch(landingHtml, /id="account-open"|id="account-create"|id="account-menu"/);
  assert.match(landingHtml, /class="demo-badge">DEMO/);
  assert.doesNotMatch(
    landingHtml,
    /id="demo-wallet"|id="wallet-form"|href="#demo-wallet"/,
  );
  assert.doesNotMatch(landingHtml, /Demo wallet|Recent simulations/);
  assert.match(landingHtml, /id="sound-volume"/);
  assert.match(landingHtml, /id="app-loader"/);
  assert.match(landingHtml, /casino-entrance\.jpg/);
  assert.match(landingHtml, /SPLIT &amp; DOUBLE/);
  assert.match(landingHtml, /including the stake/);
  assert.doesNotMatch(
    landingHtml,
    /cascading mega wins|VIP leaderboard|MULTI-LINE/,
  );
  for (const game of [
    "blackjack",
    "baccarat",
    "poker",
    "threecard",
    "roulette",
    "craps",
    "coin",
    "dice",
  ]) {
    assert.match(landingHtml, new RegExp(`href="/table-room\\?game=${game}"`));
  }
  assert.doesNotMatch(landingHtml, /href="\/table-room\?game=slots"/);
  assert.match(landingHtml, /08 TABLES OPEN/);
  assert.equal(
    (landingHtml.match(/data-game-category="slots"/g) ?? []).length,
    0,
  );
  assert.match(landingHtml, /FIVE-CARD DRAW/);
  assert.match(landingHtml, /id="game-search"/);
  assert.doesNotMatch(landingHtml, /data-game-filter="slots"/);
  assert.match(landingHtml, /data-game-filter="tables"/);
  assert.match(landingHtml, /data-game-filter="quick"/);
  assert.match(landingHtml, /id="game-empty-state"/);
  assert.match(landingHtml, /href="\/slots-club"/);
  assert.match(landingHtml, /slots_lobby_banner_1796861337586\.jpg/);
  assert.match(landingHtml, /slot_cabinet_lucky_1796861336324\.jpg/);
  assert.doesNotMatch(landingHtml, /id="game-dialog"/);
  const favicon = await fetch(`${baseUrl}/favicon.svg`);
  assert.equal(favicon.status, 200);
  assert.match(favicon.headers.get("content-type"), /image\/svg\+xml/);
  const adminPage = await fetch(`${baseUrl}/admin`);
  assert.equal(adminPage.status, 200);
  const adminHtml = await adminPage.text();
  assert.match(adminHtml, /id="message" role="status" aria-live="polite"/);
  assert.match(adminHtml, /id="unlock-dashboard"/);
  assert.match(adminHtml, /id="apply-weights"/);
  assert.doesNotMatch(adminHtml, /id="mode-form"|ALLOW_DEV_MODE=1/);

  const socketClient = await fetch(`${baseUrl}/socket.io/socket.io.js`);
  assert.equal(socketClient.status, 200);
  assert.match(socketClient.headers.get("content-type"), /javascript/);

  const quickClient = await fetch(`${baseUrl}/client`);
  assert.equal(quickClient.status, 200);
  const quickClientHtml = await quickClient.text();
  assert.match(quickClientHtml, /Table Room/);
  assert.match(quickClientHtml, /data-active-game="blackjack"/);
  assert.match(quickClientHtml, /data-room-view="gallery"/);
  assert.match(quickClientHtml, /BOARD &amp; TABLE GAMES MENU/);
  assert.doesNotMatch(quickClientHtml, /id="slots-tab"|id="slot-style"|id="slot-wheel"|id="slot-button-panel"|id="slot-reel-stops"|id="slot-rules-note"|id="fortune-slots-tab"|id="slot-theme"/);
  assert.doesNotMatch(quickClientHtml, /slot-presentation\.js|slots-3d\.js/);
  assert.match(quickClientHtml, /Blackjack/);
  assert.match(quickClientHtml, /Dice Roll/);
  assert.match(quickClientHtml, /id="blackjack-tab"/);
  assert.match(quickClientHtml, /id="baccarat-tab"/);
  assert.match(quickClientHtml, /id="roulette-tab"/);
  assert.match(quickClientHtml, /id="poker-tab"/);
  assert.match(quickClientHtml, /id="threecard-tab"/);
  assert.match(quickClientHtml, /id="craps-tab"/);
  assert.match(quickClientHtml, /id="dice-tab"/);
  assert.match(quickClientHtml, /id="coin-tab"/);
  assert.match(quickClientHtml, /id="roulette-outside-picks"/);
  assert.match(quickClientHtml, /id="guest-refill-btn"/);
  assert.match(quickClientHtml, /id="bet-summary"/);
  assert.match(quickClientHtml, /id="sound-volume"/);
  assert.match(quickClientHtml, /id="bonus-voice-toggle"/);
  assert.match(quickClientHtml, /id="bonus-display"/);
  assert.match(quickClientHtml, /id="page-celebration"/);
  assert.match(quickClientHtml, /id="experience-panel"/);
  assert.match(quickClientHtml, /id="session-insights-title"/);
  assert.match(quickClientHtml, /id="tutorial-dialog"/);
  assert.match(quickClientHtml, /id="app-loader"/);
  assert.match(quickClientHtml, /Phaser 4/);
  assert.match(quickClientHtml, /fx-controller\.js/);
  const bonusAudioScript = await fetch(`${baseUrl}/client/bonus-audio.js`);
  assert.equal(bonusAudioScript.status, 200);
  assert.match(bonusAudioScript.headers.get("content-type"), /javascript/);
  const takeoverScript = await fetch(`${baseUrl}/client/fx-controller.js`);
  assert.equal(takeoverScript.status, 200);
  assert.match(await takeoverScript.text(), /triggerTakeover/);
  const coinClient = await fetch(`${baseUrl}/client?game=coin`);
  assert.equal(coinClient.status, 200);
  const quickClientScript = await fetch(`${baseUrl}/client/app.js`);
  assert.equal(quickClientScript.status, 200);
  assert.match(quickClientScript.headers.get("content-type"), /javascript/);
  const gameClientCode = await quickClientScript.text();
  assert.match(gameClientCode, /rouletteBallMotion/);
  assert.match(gameClientCode, /RENDER_SCALE/);
  assert.match(gameClientCode, /drawExpeditionTableBackdrop/);
  assert.match(gameClientCode, /card-reveal/);
  assert.match(gameClientCode, /diceBounceTween/);
  assert.match(gameClientCode, /coin-flip/);
  assert.match(gameClientCode, /win-coin/);
  assert.match(gameClientCode, /Phaser\.BlendModes\.ADD/);
  assert.match(gameClientCode, /prefers-reduced-motion/);
  assert.match(gameClientCode, /drawTableBackdrop\("roulette"\)/);
  assert.match(gameClientCode, /SLOT_REDIRECT_MAP/);
  assert.match(gameClientCode, /enterTableGame/);
  assert.match(gameClientCode, /returnToTableGallery/);
  assert.doesNotMatch(gameClientCode, /drawTableBackdrop\("slots"\)|FIVE REEL SLOTS|lucky-lounge-slot-theme/);
  assert.match(gameClientCode, /getMasterGainNode/);

  const slotsClubPage = await fetch(`${baseUrl}/slots-club`);
  assert.equal(slotsClubPage.status, 200);
  const slotsClubHtml = await slotsClubPage.text();
  assert.match(slotsClubHtml, /data-slots-view="gallery"/);
  assert.match(slotsClubHtml, /slots_lobby_banner_1796861337586\.jpg/);
  assert.match(slotsClubHtml, /slot_cabinet_lucky_1796861336324\.jpg/);
  assert.match(slotsClubHtml, /id="club-bonus-card"/);
  assert.match(slotsClubHtml, /\/slots-sfx\.js/);
  const slotsSfxScript = await (await fetch(`${baseUrl}/slots-sfx.js`)).text();
  assert.match(slotsSfxScript, /REALM_SFX_PROFILES/);
  assert.match(slotsSfxScript, /playWildExpand/);
  assert.match(slotsSfxScript, /playScatterChime/);
  assert.match(slotsSfxScript, /playMultiplierSurge/);
  const slotsClubCode = await (await fetch(`${baseUrl}/slots-club.js`)).text();
  assert.match(slotsClubCode, /has-wild-surge/);
  assert.match(slotsClubCode, /has-scatter-burst/);
  assert.match(slotsClubCode, /has-mult-surge/);
  assert.match(slotsClubCode, /syncSlotsView\("gallery"/);

  const homeStyles = await fetch(`${baseUrl}/styles.css`);
  assert.equal(homeStyles.status, 200);
  const homeCss = await homeStyles.text();
  assert.match(homeCss, /@keyframes roulette-preview/);
  assert.match(homeCss, /@keyframes led-glow/);
  assert.match(homeCss, /\.gold-foil-text/);
  assert.match(homeCss, /@keyframes glint-sweep/);
  assert.match(homeCss, /\.game-filter\.active/);
  assert.match(homeCss, /\.roulette-art::before/);
  assert.match(homeCss, /\.game-empty-state\[hidden\]/);
  assert.match(
    await (await fetch(`${baseUrl}/app.js`)).text(),
    /function filterGames\(\)/,
  );
  const gameStyles = await fetch(`${baseUrl}/client/styles.css`);
  assert.equal(gameStyles.status, 200);
  const roomCss = await gameStyles.text();
  assert.doesNotMatch(roomCss, /action-led-glow/);
  assert.match(roomCss, /inset 0 1px rgba\(255, 255, 255, \.28\)/);
  assert.match(
    roomCss,
    /\.game-tab \{\s*min-height: 40px;[\s\S]*font-size: 14px;/,
  );
  assert.doesNotMatch(roomCss, /animation:\s*led-pulse/);
  assert.match(roomCss, /@media \(min-width: 521px\)/);
  assert.match(roomCss, /@media \(max-width: 520px\)/);
  assert.match(roomCss, /bet-preset\[aria-pressed="true"\]/);
  assert.match(quickClientHtml, /aria-label="Quick demo bet amounts"/);
  const phaserClient = await fetch(`${baseUrl}/client/phaser.min.js`);
  assert.equal(phaserClient.status, 200);
  assert.match(phaserClient.headers.get("content-type"), /javascript/);
  assert.match(quickClientHtml, /phaser\.min\.js/);
  const adminScript = await fetch(`${baseUrl}/admin.js`);
  assert.equal(adminScript.status, 200);
  const adminCode = await adminScript.text();
  assert.match(
    adminCode,
    /unreadable response \(HTTP \$\{response\.status\}\)/,
  );
  assert.match(adminCode, /Showing the last successful metrics/);
  assert.match(
    adminCode,
    /weights were updated, but the dashboard could not refresh/,
  );
  assert.match(adminCode, /aria-busy/);
  const adminStyles = await fetch(`${baseUrl}/admin.css`);
  assert.equal(adminStyles.status, 200);
  const adminCss = await adminStyles.text();
  assert.match(adminCss, /#message\[data-state="success"\]/);
  assert.match(adminCss, /#message\[data-state="error"\]/);

  const response = await fetch(`${baseUrl}/api/state`);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal((await response.json()).balance, 1000);
  assert.match(response.headers.get("set-cookie"), /HttpOnly; SameSite=Strict/);
  assert.doesNotMatch(response.headers.get("set-cookie"), /;\sSecure/);

  const proxiedResponse = await fetch(`${baseUrl}/api/state`, {
    headers: { "X-Forwarded-Proto": "https" },
  });
  assert.equal(proxiedResponse.status, 200);
  assert.match(
    proxiedResponse.headers.get("set-cookie"),
    /HttpOnly; SameSite=Lax;[\s\S]*;\sSecure/,
  );
});

test("serves every registered static route and rejects unknown pages and methods", async () => {
  const routes = [
    ["/", /text\/html/],
    ["/favicon.ico", /image\/svg\+xml/],
    ["/favicon.svg", /image\/svg\+xml/],
    ["/styles.css", /text\/css/],
    ["/app.js", /javascript/],
    ["/soundtracks.js", /javascript/],
    ["/lobby-ambience.js", /javascript/],
    ["/i18n.js", /javascript/],
    ["/shared-nav.css", /text\/css/],
    ["/loading.css", /text\/css/],
    ["/assets/casino-entrance.jpg", /image\/jpeg/],
    ["/assets/aistudio/baja-casino-bg_0c940577.jpg", /image\/jpeg/],
    ["/table-room", /text\/html/],
    ["/tables", /text\/html/],
    ["/src/assets/images/lounge_hero_artwork_1796376654223.jpg", /image\/jpeg/],
    ["/src/assets/images/art_slots_cabinet_1796376653017.jpg", /image\/jpeg/],
    ["/src/assets/images/art_blackjack_felt_1796376654523.jpg", /image\/jpeg/],
    ["/src/assets/images/art_roulette_wheel_1796376655135.jpg", /image\/jpeg/],
    ["/src/assets/images/art_poker_hand_1796376654691.jpg", /image\/jpeg/],
    ["/src/assets/images/art_relic_artifacts_1796376655513.jpg", /image\/jpeg/],
    ["/src/assets/images/slot_machine_cosmic_1796377263400.jpg", /image\/jpeg/],
    ["/src/assets/images/slot_machine_pharaoh_1796377265325.jpg", /image\/jpeg/],
    ["/src/assets/images/slot_machine_dragon_1796377264602.jpg", /image\/jpeg/],
    ["/src/assets/images/slot_machine_cyber_1796377270648.jpg", /image\/jpeg/],
    ["/src/assets/images/slot_machine_pirate_1796377265321.jpg", /image\/jpeg/],
    ["/src/assets/images/slot_machine_western_1796377265438.jpg", /image\/jpeg/],
    ["/src/assets/images/slot_cabinet_roaring_1796834631091.jpg", /image\/jpeg/],
    ["/src/assets/images/slot_cabinet_aztec_1796834631869.jpg", /image\/jpeg/],
    ["/src/assets/images/slot_cabinet_cybervault_1796834632084.jpg", /image\/jpeg/],
    ["/src/assets/images/slot_cabinet_lucky_1796861336324.jpg", /image\/jpeg/],
    ["/src/assets/images/slots_lobby_banner_1796861337586.jpg", /image\/jpeg/],
    ["/src/assets/images/slot_backdrop_roaring_1796861337531.jpg", /image\/jpeg/],
    ["/src/assets/images/slot_backdrop_aztec_1796861336716.jpg", /image\/jpeg/],
    ["/src/assets/images/slot_backdrop_pirate_1796861337113.jpg", /image\/jpeg/],
    ["/src/assets/images/slot_backdrop_pharaoh_1796861338744.jpg", /image\/jpeg/],
    ["/src/assets/images/slot_cabinet_jungle.svg", /image\/svg\+xml/],
    ["/src/assets/images/slot_cabinet_norse.svg", /image\/svg\+xml/],
    ["/src/assets/images/slot_machine_neon.svg", /image\/svg\+xml/],
    ["/src/assets/images/slot_cabinet_jungle_1797013646763.jpg", /image\/jpeg/],
    ["/src/assets/images/slot_cabinet_norse_1797013648097.jpg", /image\/jpeg/],
    ["/src/assets/images/slot_machine_neon_1797013645520.jpg", /image\/jpeg/],

    ["/slots-club", /text\/html/],
    ["/slots-club/", /text\/html/],
    ["/slots", /text\/html/],
    ["/slots/", /text\/html/],
    ["/slots-lobby", /text\/html/],
    ["/slots-club.css", /text\/css/],
    ["/slots-club.js", /javascript/],
    ["/slots-sfx.js", /javascript/],
    ["/arcade", /text\/html/],
    ["/arcade/", /text\/html/],
    ["/games/cosmic-slots.html", /text\/html/],
    ["/games/multi-theme-slots.html", /text\/html/],
    ["/admin", /text\/html/],
    ["/admin/", /text\/html/],
    ["/admin.css", /text\/css/],
    ["/admin.js", /javascript/],
    ["/client", /text\/html/],
    ["/client/", /text\/html/],
    ["/client/artifacts.js", /javascript/],
    ["/client/styles.css", /text\/css/],
    ["/client/app.js", /javascript/],
    ["/client/bonus-audio.js", /javascript/],
    ["/client/fx-controller.js", /javascript/],
    ["/client/phaser.min.js", /javascript/],
    ...["question", "seven", "cherry", "orange", "watermelon", "grapes"].map(
      (symbol) => [`/client/assets/slots/${symbol}.svg`, /image\/svg\+xml/],
    ),
  ];

  for (const [path, contentType] of routes) {
    const response = await fetch(`${baseUrl}${path}`);
    assert.equal(response.status, 200, `${path} should be served`);
    assert.match(
      response.headers.get("content-type"),
      contentType,
      `${path} should have the expected content type`,
    );
    const expectedCache = response.headers
      .get("content-type")
      ?.includes("text/html")
      ? "no-cache"
      : "public, max-age=3600";
    assert.equal(
      response.headers.get("cache-control"),
      expectedCache,
      `${path} should use the expected cache policy`,
    );
    assert.ok(
      (await response.arrayBuffer()).byteLength > 0,
      `${path} should not be empty`,
    );
  }

  for (const game of [
    "blackjack",
    "baccarat",
    "poker",
    "threecard",
    "roulette",
    "craps",
    "coin",
    "dice",
  ]) {
    const response = await fetch(`${baseUrl}/table-room?game=${game}`);
    assert.equal(response.status, 200, `${game} table link should load`);
  }

  for (const legacySlot of [
    "slots",
    "fortune-slots",
    "mechanical-slots",
    "slots-3d",
    "roaring-forties",
    "cosmic",
  ]) {
    const redirectResponse = await fetch(
      `${baseUrl}/table-room?game=${legacySlot}`,
      { redirect: "manual" },
    );
    assert.equal(
      redirectResponse.status,
      302,
      `${legacySlot} should redirect out of Table Room to Slots Club`,
    );
    assert.match(
      redirectResponse.headers.get("location"),
      /^\/slots-club\?machine=/,
    );
  }

  const tablesRedirect = await fetch(`${baseUrl}/tables?game=slots`, {
    redirect: "manual",
  });
  assert.equal(tablesRedirect.status, 302);
  assert.equal(tablesRedirect.headers.get("location"), "/slots-club?machine=lucky");

  const missingPage = await fetch(`${baseUrl}/not-a-route`);
  assert.equal(missingPage.status, 404);
  const unsupportedMethod = await fetch(baseUrl, { method: "POST" });
  assert.equal(unsupportedMethod.status, 405);
  const missingApi = await fetch(`${baseUrl}/api/not-a-route`, {
    headers: { Origin: baseUrl },
  });
  assert.equal(missingApi.status, 404);
});

test("database health endpoint reports healthy database specs", async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.ok(response.status === 200 || response.status === 503);
  const health = await response.json();
  assert.ok(health.status === "ok" || health.status === "degraded");
  assert.ok(health.timestamp);
  assert.equal(health.driver, "sqlite");
  // When authenticated as admin, full diagnostics are available
  if (health.database) {
    assert.equal(health.database.integrity, "ok");
    assert.equal(health.database.foreignKeysEnabled, true);
    assert.equal(health.database.malformedSessions, 0);
  }
});

test("validates API content types, JSON bodies, and guest-only account actions", async () => {
  const stateResponse = await fetch(`${baseUrl}/api/state`);
  const cookie = stateResponse.headers.get("set-cookie").split(";")[0];
  const headers = {
    Cookie: cookie,
    Origin: baseUrl,
    "Content-Type": "application/json",
  };

  const account = await fetch(`${baseUrl}/api/account`);
  assert.deepEqual(await account.json(), { authenticated: false });

  const profile = await fetch(`${baseUrl}/api/account/profile`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      displayName: "Guest Player",
      leaderboardOptIn: false,
    }),
  });
  assert.equal(profile.status, 401);

  const reward = await fetch(`${baseUrl}/api/rewards/daily`, {
    method: "POST",
    headers,
    body: "{}",
  });
  assert.equal(reward.status, 401);

  const unsupportedContentType = await fetch(`${baseUrl}/api/play`, {
    method: "POST",
    headers: { Cookie: cookie, Origin: baseUrl, "Content-Type": "text/plain" },
    body: "{}",
  });
  assert.equal(unsupportedContentType.status, 415);

  const malformedJson = await fetch(`${baseUrl}/api/play`, {
    method: "POST",
    headers,
    body: "{invalid",
  });
  assert.equal(malformedJson.status, 400);
  assert.match((await malformedJson.json()).error, /valid JSON/i);

  const oversizedJson = await fetch(`${baseUrl}/api/play`, {
    method: "POST",
    headers,
    body: JSON.stringify({ unused: "x".repeat(1100) }),
  });
  assert.equal(oversizedJson.status, 413);
  assert.match((await oversizedJson.json()).error, /too large/i);
});

test("accounts transfer guest credits, claim one daily reward, and respect leaderboard opt-in", async () => {
  const stateResponse = await fetch(`${baseUrl}/api/state`);
  let cookie = stateResponse.headers.get("set-cookie").split(";")[0];
  const call = (path, body) =>
    fetch(`${baseUrl}${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        Cookie: cookie,
        Origin: baseUrl,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });

  const played = await call("/api/play", {
    game: "coin",
    bet: 10,
    choice: "heads",
    requestId: "registration-coin",
  });
  assert.equal(played.status, 200);
  const guestBalance = (await played.json()).balance;

  const email = `player-${Date.now()}@example.test`;
  const registration = await call("/api/auth/register", {
    email,
    password: "a-unique-password-123",
    displayName: "Progress Player",
    leaderboardOptIn: true,
  });
  assert.equal(registration.status, 201);
  const registered = await registration.json();
  assert.equal(registered.balance, guestBalance);
  assert.equal(registered.emailVerified, false);
  cookie = registration.headers.get("set-cookie").split(";")[0];

  const accountPlay = await call("/api/play", {
    game: "coin",
    bet: 1,
    choice: "heads",
    requestId: "account-coin",
  });
  assert.equal(accountPlay.status, 200);
  const playerAccount = await (await call("/api/account")).json();
  assert.equal(playerAccount.account.gamesPlayed, 1);
  assert.equal(playerAccount.account.games.coin, 1);
  assert.equal(playerAccount.account.games.dice, 0);
  assert.ok(
    playerAccount.account.achievements.some(
      (achievement) => achievement.title === "First Play",
    ),
  );
  const balanceBeforeReward = playerAccount.balance;

  const leaderboard = await (await call("/api/leaderboard")).json();
  assert.ok(
    leaderboard.entries.some(
      (entry) => entry.displayName === "Progress Player",
    ),
  );
  assert.equal(
    "email" in
      leaderboard.entries.find(
        (entry) => entry.displayName === "Progress Player",
      ),
    false,
  );

  const reward = await call("/api/rewards/daily", {});
  assert.equal(reward.status, 200);
  const rewarded = await reward.json();
  assert.equal(rewarded.balance, balanceBeforeReward + 100);
  assert.equal(rewarded.dailyRewardAvailable, false);
  assert.equal((await call("/api/rewards/daily", {})).status, 409);

  const optedOut = await call("/api/account/profile", {
    displayName: "Progress Player",
    leaderboardOptIn: false,
  });
  assert.equal(optedOut.status, 200);
  const optedOutLeaderboard = await (await call("/api/leaderboard")).json();
  assert.equal(
    optedOutLeaderboard.entries.some(
      (entry) => entry.displayName === "Progress Player",
    ),
    false,
  );

  const logout = await call("/api/auth/logout", {});
  assert.equal(logout.status, 200);
  cookie = logout.headers.get("set-cookie").split(";")[0];
  const login = await call("/api/auth/login", {
    email,
    password: "a-unique-password-123",
  });
  assert.equal(login.status, 200);
  assert.equal((await login.json()).balance, balanceBeforeReward + 100);
});

test("seeded admin, rios, and test accounts can sign in by username without registration fields", async () => {
  const loginWith = async (identifier, password) => {
    const state = await fetch(`${baseUrl}/api/state`);
    const cookie = state.headers.get("set-cookie").split(";")[0];
    const response = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: {
        Cookie: cookie,
        Origin: baseUrl,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ identifier, password }),
    });
    return { response, data: await response.json() };
  };

  const badLogin = await loginWith("admin", "wrong-password");
  assert.equal(badLogin.response.status, 401);

  const adminLogin = await loginWith("admin", "TJ 1 2 3 4 5 6 678");
  assert.equal(adminLogin.response.status, 200);
  assert.equal(adminLogin.data.authenticated, true);
  assert.equal(adminLogin.data.account.username, "admin");
  assert.equal(adminLogin.data.account.role, "admin");
  assert.equal(adminLogin.data.account.displayName, "Admin");

  const riosLogin = await loginWith("rios", "12345678");
  assert.equal(riosLogin.response.status, 200);
  assert.equal(riosLogin.data.authenticated, true);
  assert.equal(riosLogin.data.account.username, "rios");
  assert.equal(riosLogin.data.account.role, "admin");
  assert.equal(riosLogin.data.account.displayName, "Rios");

  const testLogin = await loginWith("test", "test");
  assert.equal(testLogin.response.status, 200);
  assert.equal(testLogin.data.authenticated, true);
  assert.equal(testLogin.data.account.username, "test");
  assert.equal(testLogin.data.account.role, "user");
  assert.equal(testLogin.data.account.displayName, "Test User");
  assert.equal(testLogin.data.balance, 4000);
  assert.equal(testLogin.data.currency, "USD");
});

test("demo wallet simulates account-only transfers with idempotent retries and private history", async () => {
  const state = await fetch(`${baseUrl}/api/state`);
  let cookie = state.headers.get("set-cookie").split(";")[0];
  const call = (path, body, origin = baseUrl) =>
    fetch(`${baseUrl}${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        Cookie: cookie,
        Origin: origin,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  assert.equal((await call("/api/demo-wallet")).status, 401);
  assert.equal(
    (
      await call("/api/demo-wallet", {
        kind: "deposit",
        method: "paypal",
        amount: 100,
        requestId: "guest",
      })
    ).status,
    401,
  );
  const email = `wallet-${Date.now()}@example.test`;
  const registration = await call("/api/auth/register", {
    email,
    password: "a-unique-password-123",
    displayName: "Wallet Player",
    leaderboardOptIn: false,
  });
  assert.equal(registration.status, 201);
  cookie = registration.headers.get("set-cookie").split(";")[0];
  const deposit = {
    kind: "deposit",
    method: "paypal",
    amount: 150,
    requestId: "deposit-1",
  };
  assert.equal(
    (await call("/api/demo-wallet", deposit, "https://example.invalid")).status,
    403,
  );
  for (const invalid of [
    { ...deposit, amount: 0 },
    { ...deposit, amount: 10001 },
    { ...deposit, amount: 1.5 },
    { ...deposit, method: "real-provider" },
    { ...deposit, kind: "payment" },
    { ...deposit, requestId: "" },
  ])
    assert.equal((await call("/api/demo-wallet", invalid)).status, 400);
  const added = await (await call("/api/demo-wallet", deposit)).json();
  assert.equal(added.balance, 1150);
  assert.equal(added.transaction.balanceAfter, 1150);
  const removed = await (
    await call("/api/demo-wallet", {
      kind: "withdrawal",
      method: "bank",
      amount: 200,
      requestId: "withdraw-1",
    })
  ).json();
  assert.equal(removed.balance, 950);
  const duplicate = await (await call("/api/demo-wallet", deposit)).json();
  assert.equal(duplicate.duplicate, true);
  assert.equal(duplicate.balance, 950);
  assert.equal(
    (await call("/api/demo-wallet", { ...deposit, amount: 151 })).status,
    409,
  );
  assert.equal(
    (
      await call("/api/demo-wallet", {
        kind: "withdrawal",
        method: "paypal",
        amount: 951,
        requestId: "too-large",
      })
    ).status,
    409,
  );
  const history = await (await call("/api/demo-wallet")).json();
  assert.equal(history.balance, 950);
  assert.deepEqual(
    history.transactions.map(({ kind }) => kind),
    ["withdrawal", "deposit"],
  );
  const logout = await call("/api/auth/logout", {});
  cookie = logout.headers.get("set-cookie").split(";")[0];
  assert.equal((await call("/api/demo-wallet")).status, 401);
  const login = await call("/api/auth/login", {
    email,
    password: "a-unique-password-123",
  });
  cookie = login.headers.get("set-cookie").split(";")[0];
  const restored = await (await call("/api/demo-wallet")).json();
  assert.equal(restored.balance, 950);
  assert.equal(restored.transactions.length, 2);
  const secondLogout = await call("/api/auth/logout", {});
  cookie = secondLogout.headers.get("set-cookie").split(";")[0];
  const secondRegistration = await call("/api/auth/register", {
    email: `wallet-other-${Date.now()}@example.test`,
    password: "a-unique-password-123",
    displayName: "Wallet Other",
    leaderboardOptIn: false,
  });
  cookie = secondRegistration.headers.get("set-cookie").split(";")[0];
  const otherHistory = await (await call("/api/demo-wallet")).json();
  assert.equal(otherHistory.balance, 1000);
  assert.deepEqual(otherHistory.transactions, []);
});

test("rejects cross-origin play requests and invalid bet sizes", async () => {
  const stateResponse = await fetch(`${baseUrl}/api/state`);
  const cookie = stateResponse.headers.get("set-cookie").split(";")[0];
  const crossOrigin = await fetch(`${baseUrl}/api/play`, {
    method: "POST",
    headers: {
      Cookie: cookie,
      Origin: "https://example.invalid",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ game: "coin", bet: 10, choice: "heads" }),
  });
  assert.equal(crossOrigin.status, 403);

  const invalidBet = await fetch(`${baseUrl}/api/play`, {
    method: "POST",
    headers: {
      Cookie: cookie,
      Origin: baseUrl,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ game: "coin", bet: 101, choice: "heads" }),
  });
  assert.equal(invalidBet.status, 400);
});

test("validates Dice Roll choices and resolves the roll on the server", async () => {
  const stateResponse = await fetch(`${baseUrl}/api/state`);
  const cookie = stateResponse.headers.get("set-cookie").split(";")[0];
  const call = (choice) =>
    fetch(`${baseUrl}/api/play`, {
      method: "POST",
      headers: {
        Cookie: cookie,
        Origin: baseUrl,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        game: "dice",
        bet: 10,
        choice,
        requestId: `dice-choice-${choice}`,
      }),
    });

  const invalid = await call(7);
  assert.equal(invalid.status, 400);
  assert.match((await invalid.json()).error, /die face from 1 to 6/);

  const response = await call(4);
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.ok(result.result.number >= 1 && result.result.number <= 6);
  assert.equal(result.result.choice, 4);
  assert.equal(result.payout, result.result.number === 4 ? 50 : 0);
  assert.equal(result.balance, 990 + result.payout);
});

test("plays through an authenticated same-origin socket and updates the session balance", async () => {
  const stateResponse = await fetch(`${baseUrl}/api/state`);
  const cookie = stateResponse.headers.get("set-cookie").split(";")[0];
  const client = createSocketClient(baseUrl, {
    transports: ["websocket"],
    extraHeaders: { Cookie: cookie, Origin: baseUrl },
    reconnection: false,
  });

  try {
    const connected = new Promise((resolve, reject) => {
      client.once("connect", resolve);
      client.once("connect_error", reject);
    });
    const initialBalance = new Promise((resolve) =>
      client.once("balance_update", resolve),
    );
    await connected;
    assert.equal(await initialBalance, 1000);

    const result = new Promise((resolve, reject) => {
      client.once("spin_result", resolve);
      client.once("game_error", (error) => reject(new Error(error.error)));
    });
    const updatedBalance = new Promise((resolve) =>
      client.once("balance_update", resolve),
    );
    client.emit("place_bet", {
      game: "coin",
      bet: 10,
      choice: "heads",
      requestId: "test-1",
    });
    const response = await result;
    assert.equal(response.requestId, "test-1");
    assert.ok([0, 20].includes(response.payout));
    assert.equal(response.balance, 990 + response.payout);
    assert.equal(await updatedBalance, response.balance);
  } finally {
    client.disconnect();
  }
});

test("instant game commands return the persisted receipt and reject requestId conflicts", async () => {
  const stateResponse = await fetch(`${baseUrl}/api/state`);
  const cookie = stateResponse.headers.get("set-cookie").split(";")[0];
  const headers = {
    Cookie: cookie,
    Origin: baseUrl,
    "Content-Type": "application/json",
  };
  const command = {
    game: "coin",
    bet: 10,
    choice: "heads",
    requestId: "idempotent-coin-http",
  };

  const firstResponse = await fetch(`${baseUrl}/api/play`, {
    method: "POST",
    headers,
    body: JSON.stringify(command),
  });
  assert.equal(firstResponse.status, 200);
  const first = await firstResponse.json();

  const replayResponse = await fetch(`${baseUrl}/api/play`, {
    method: "POST",
    headers,
    body: JSON.stringify(command),
  });
  assert.equal(replayResponse.status, 200);
  assert.deepEqual(await replayResponse.json(), first);

  const stateAfterReplay = await fetch(`${baseUrl}/api/state`, { headers });
  assert.equal((await stateAfterReplay.json()).balance, first.balance);

  const conflictResponse = await fetch(`${baseUrl}/api/play`, {
    method: "POST",
    headers,
    body: JSON.stringify({ ...command, choice: "tails" }),
  });
  assert.equal(conflictResponse.status, 409);
  const conflict = await conflictResponse.json();
  assert.equal(conflict.code, "request_conflict");
});

test("rejects Blackjack through the instant play endpoint and preserves its stateful flow", async () => {
  const stateResponse = await fetch(`${baseUrl}/api/state`);
  const cookie = stateResponse.headers.get("set-cookie").split(";")[0];
  const response = await fetch(`${baseUrl}/api/play`, {
    method: "POST",
    headers: {
      Cookie: cookie,
      Origin: baseUrl,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      game: "blackjack",
      bet: 10,
      requestId: "legacy-blackjack",
    }),
  });
  assert.equal(response.status, 409);
  assert.match((await response.json()).error, /persistent deal\/action flow/);
});

test("Socket.IO replays the same instant command without changing the balance", async () => {
  const stateResponse = await fetch(`${baseUrl}/api/state`);
  const cookie = stateResponse.headers.get("set-cookie").split(";")[0];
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
    const command = {
      game: "coin",
      bet: 15,
      choice: "tails",
      requestId: "idempotent-coin-socket",
    };
    const firstEvent = waitForSocketEvent(client, [
      "spin_result",
      "game_error",
    ]);
    client.emit("place_bet", command);
    const first = await firstEvent;
    assert.equal(first.event, "spin_result");

    const replayEvent = waitForSocketEvent(client, [
      "spin_result",
      "game_error",
    ]);
    client.emit("place_bet", command);
    const replay = await replayEvent;
    assert.equal(replay.event, "spin_result");
    assert.deepEqual(replay.data, first.data);

    const conflictEvent = waitForSocketEvent(client, [
      "spin_result",
      "game_error",
    ]);
    client.emit("place_bet", { ...command, choice: "heads" });
    const conflict = await conflictEvent;
    assert.equal(conflict.event, "game_error");
    assert.equal(conflict.data.code, "request_conflict");
  } finally {
    client.disconnect();
  }
});

test("rejects cross-origin socket handshakes", async () => {
  const stateResponse = await fetch(`${baseUrl}/api/state`);
  const cookie = stateResponse.headers.get("set-cookie").split(";")[0];
  const client = createSocketClient(baseUrl, {
    transports: ["websocket"],
    extraHeaders: { Cookie: cookie, Origin: "https://example.invalid" },
    reconnection: false,
    timeout: 2000,
  });

  try {
    const error = await new Promise((resolve, reject) => {
      client.once("connect", () =>
        reject(new Error("Cross-origin socket connected unexpectedly.")),
      );
      client.once("connect_error", resolve);
    });
    assert.match(
      error.message,
      /websocket error|xhr poll error|connection error/i,
    );
  } finally {
    client.disconnect();
  }
});

test("plays an authenticated blackjack hand through server-authoritative socket events", async () => {
  const stateResponse = await fetch(`${baseUrl}/api/state`);
  const cookie = stateResponse.headers.get("set-cookie").split(";")[0];
  const client = createSocketClient(baseUrl, {
    transports: ["websocket"],
    extraHeaders: { Cookie: cookie, Origin: baseUrl },
    reconnection: false,
  });

  try {
    const connected = new Promise((resolve, reject) => {
      client.once("connect", resolve);
      client.once("connect_error", reject);
    });
    await connected;

    let responseEvent = waitForSocketEvent(client, [
      "blackjack_start",
      "blackjack_over",
      "game_error",
    ]);
    client.emit("blackjack_deal", { bet: 10, requestId: "bj-deal-1" });
    let response = await responseEvent;
    assert.notEqual(response.event, "game_error", response.data?.error);
    assert.equal(response.data.requestId, "bj-deal-1");

    if (response.event === "blackjack_start") {
      assert.equal(response.data.state.status, "playing");
      assert.deepEqual(response.data.state.dealer[1], { hidden: true });

      responseEvent = waitForSocketEvent(client, ["game_error"]);
      client.emit("blackjack_deal", {
        bet: 10,
        requestId: "bj-deal-duplicate",
      });
      const duplicate = await responseEvent;
      assert.match(duplicate.data.error, /current blackjack hand/);

      responseEvent = waitForSocketEvent(client, [
        "blackjack_over",
        "game_error",
      ]);
      client.emit("blackjack_action", {
        action: "stand",
        requestId: "bj-stand-1",
      });
      response = await responseEvent;
      assert.equal(response.event, "blackjack_over", response.data?.error);
      assert.equal(response.data.requestId, "bj-stand-1");
    } else {
      assert.equal(response.data.state.status, "finished");
    }

    assert.equal(response.data.balance, 990 + response.data.payout);
    assert.equal(response.data.state.dealer[1].hidden, undefined);
  } finally {
    client.disconnect();
  }
});

test("supports a server-validated blackjack split and double down", async () => {
  const sessionResponse = await fetch(`${baseUrl}/api/state`);
  const cookie = sessionResponse.headers.get("set-cookie").split(";")[0];
  const sessionId = cookie.slice(cookie.indexOf("=") + 1);
  const firstHand = {
    bet: 10,
    deck: [
      { rank: "6", suit: "clubs" },
      { rank: "4", suit: "clubs" },
      { rank: "3", suit: "clubs" },
    ],
    player: [
      { rank: "8", suit: "hearts" },
      { rank: "8", suit: "spades" },
    ],
    dealer: [
      { rank: "10", suit: "clubs" },
      { rank: "6", suit: "diamonds" },
    ],
    status: "playing",
    outcome: null,
    payout: 0,
  };
  store.update(sessionId, { balance: 990, blackjack: firstHand, poker: null });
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
    const splitResponse = waitForSocketEvent(client, [
      "blackjack_update",
      "game_error",
    ]);
    client.emit("blackjack_action", {
      action: "split",
      requestId: "bj-split-1",
    });
    const split = await splitResponse;
    assert.equal(split.event, "blackjack_update", split.data?.error);
    assert.equal(split.data.balance, 980);
    assert.equal(split.data.state.hands.length, 2);

    const nextSessionResponse = await fetch(`${baseUrl}/api/state`);
    const nextCookie = nextSessionResponse.headers
      .get("set-cookie")
      .split(";")[0];
    const nextSessionId = nextCookie.slice(nextCookie.indexOf("=") + 1);
    const doubleHand = {
      bet: 10,
      deck: [
        { rank: "K", suit: "clubs" },
        { rank: "5", suit: "clubs" },
      ],
      player: [
        { rank: "10", suit: "clubs" },
        { rank: "6", suit: "hearts" },
      ],
      dealer: [
        { rank: "10", suit: "diamonds" },
        { rank: "6", suit: "spades" },
      ],
      status: "playing",
      outcome: null,
      payout: 0,
    };
    store.update(nextSessionId, {
      balance: 990,
      blackjack: doubleHand,
      poker: null,
    });
    const doubleClient = createSocketClient(baseUrl, {
      transports: ["websocket"],
      extraHeaders: { Cookie: nextCookie, Origin: baseUrl },
      reconnection: false,
    });
    try {
      await new Promise((resolve, reject) => {
        doubleClient.once("connect", resolve);
        doubleClient.once("connect_error", reject);
      });
      const doubleResponse = waitForSocketEvent(doubleClient, [
        "blackjack_over",
        "game_error",
      ]);
      doubleClient.emit("blackjack_action", {
        action: "double",
        requestId: "bj-double-1",
      });
      const doubled = await doubleResponse;
      assert.equal(doubled.event, "blackjack_over", doubled.data?.error);
      assert.equal(doubled.data.balance, 1020);
      assert.equal(doubled.data.payout, 40);
    } finally {
      doubleClient.disconnect();
    }
  } finally {
    client.disconnect();
  }
});

test("plays video poker through server-authoritative deal and draw events", async () => {
  const stateResponse = await fetch(`${baseUrl}/api/state`);
  const cookie = stateResponse.headers.get("set-cookie").split(";")[0];
  const sessionId = cookie.slice(cookie.indexOf("=") + 1);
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
    const dealResponse = waitForSocketEvent(client, [
      "video_poker_start",
      "game_error",
    ]);
    client.emit("video_poker_deal", { bet: 10, requestId: "poker-deal-1" });
    const dealt = await dealResponse;
    assert.equal(dealt.event, "video_poker_start", dealt.data?.error);
    assert.equal(dealt.data.balance, 990);
    assert.equal(dealt.data.state.cards.length, 5);
    assert.equal(store.get(sessionId).poker.status, "draw");

    const resultResponse = waitForSocketEvent(client, [
      "video_poker_result",
      "game_error",
    ]);
    client.emit("video_poker_draw", {
      holds: [0, 1, 2, 3, 4],
      requestId: "poker-draw-1",
    });
    const result = await resultResponse;
    assert.equal(result.event, "video_poker_result", result.data?.error);
    assert.equal(result.data.state.status, "finished");
    assert.ok(Number.isInteger(result.data.payout));
    assert.equal(result.data.balance, 990 + result.data.payout);
    assert.equal(store.get(sessionId).poker, null);
  } finally {
    client.disconnect();
  }
});

test("admin metrics and slot controls enforce role-based authentication and ADMIN_TOKEN", async () => {
  const priorToken = process.env.ADMIN_TOKEN;
  const token = "local-admin-token-that-is-at-least-32-characters";
  const endpoint = `${baseUrl}/api/admin/metrics`;
  try {
    delete process.env.ADMIN_TOKEN;
    const unauthDirect = await fetch(endpoint, { headers: { Origin: baseUrl } });
    assert.equal(unauthDirect.status, 401);

    const playerState = await fetch(`${baseUrl}/api/state`);
    let playerCookie = playerState.headers.get("set-cookie").split(";")[0];
    const playerLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { Cookie: playerCookie, Origin: baseUrl, "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: "test", password: "test" }),
    });
    assert.equal(playerLogin.status, 200);
    playerCookie = playerLogin.headers.get("set-cookie").split(";")[0];

    const forbidden = await fetch(endpoint, {
      headers: { Origin: baseUrl, Cookie: playerCookie },
    });
    assert.equal(forbidden.status, 403);

    const adminState = await fetch(`${baseUrl}/api/state`);
    let adminCookie = adminState.headers.get("set-cookie").split(";")[0];
    const adminLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { Cookie: adminCookie, Origin: baseUrl, "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: "admin", password: "TJ 1 2 3 4 5 6 678" }),
    });
    assert.equal(adminLogin.status, 200);
    adminCookie = adminLogin.headers.get("set-cookie").split(";")[0];

    const directAdmin = await fetch(endpoint, {
      headers: { Origin: baseUrl, Cookie: adminCookie },
    });
    assert.equal(directAdmin.status, 200);
    const directData = await directAdmin.json();
    assert.ok(directData.stats && typeof directData.stats.totalGamesPlayed === "number");
    assert.ok(directData.stats.byGame && typeof directData.stats.byGame.blackjack === "number");

    process.env.ADMIN_TOKEN = "short-token";
    const disabled = await fetch(endpoint, { headers: { Origin: baseUrl } });
    assert.equal(disabled.status, 503);

    process.env.ADMIN_TOKEN = token;
    const unauthorized = await fetch(endpoint, {
      headers: { Origin: baseUrl },
    });
    assert.equal(unauthorized.status, 401);

    const headers = { Origin: baseUrl, "X-Admin-Token": token };
    const metricsResponse = await fetch(endpoint, { headers });
    assert.equal(metricsResponse.status, 200);
    const metrics = await metricsResponse.json();
    assert.ok(Number.isInteger(metrics.activeSockets));
    assert.ok(metrics.walletCredits >= 0);
    assert.ok(metrics.maximumUnsettledPayout >= 0);

    const healthResponse = await fetch(`${baseUrl}/api/admin/health`, {
      headers,
    });
    assert.equal(healthResponse.status, 200);
    const health = await healthResponse.json();
    assert.equal(health.ok, true);
    assert.equal(health.database.integrity, "ok");

    const usersResponse = await fetch(
      `${baseUrl}/api/admin/users?search=admin`,
      { headers },
    );
    assert.equal(usersResponse.status, 200);
    const foundUsers = (await usersResponse.json()).users;
    assert.ok(foundUsers.some((u) => u.username === "admin" && u.email === "admin@baja.local"));

    const changedWeights = {
      SEVEN: 1,
      WATERMELON: 1,
      GRAPES: 1,
      ORANGE: 1,
      CHERRY: 1,
    };
    const update = await fetch(`${baseUrl}/api/admin/slot-weights`, {
      method: "PUT",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ weights: changedWeights }),
    });
    assert.equal(update.status, 200);
    assert.deepEqual((await update.json()).slots.weights, changedWeights);

    const invalid = await fetch(`${baseUrl}/api/admin/slot-weights`, {
      method: "PUT",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ weights: { SEVEN: 0 } }),
    });
    assert.equal(invalid.status, 400);

    const restore = await fetch(`${baseUrl}/api/admin/slot-weights`, {
      method: "PUT",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ weights: metrics.slots.weights }),
    });
    assert.equal(restore.status, 200);

    const invalidCredit = await fetch(`${baseUrl}/api/admin/credits`, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: "admin", amount: 0 }),
    });
    assert.equal(invalidCredit.status, 400);
    const beforeCredit = await fetch(
      `${baseUrl}/api/admin/users?search=admin@baja.local`,
      { headers },
    );
    const beforeBalance = (await beforeCredit.json()).users[0].balance;
    const credit = await fetch(`${baseUrl}/api/admin/credits`, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({
        identifier: "admin",
        amount: 25,
        note: "Automated test",
      }),
    });
    assert.equal(credit.status, 200);
    const adjustment = (await credit.json()).adjustment;
    assert.equal(adjustment.balanceBefore, beforeBalance);
    assert.equal(adjustment.balanceAfter, beforeBalance + 25);
  } finally {
    if (priorToken === undefined) delete process.env.ADMIN_TOKEN;
    else process.env.ADMIN_TOKEN = priorToken;
  }
});

test("resolves roulette spins on the server and returns the winning wheel number", async () => {
  const stateResponse = await fetch(`${baseUrl}/api/state`);
  const cookie = stateResponse.headers.get("set-cookie").split(";")[0];
  const client = createSocketClient(baseUrl, {
    transports: ["websocket"],
    extraHeaders: { Cookie: cookie, Origin: baseUrl },
    reconnection: false,
  });

  try {
    const connected = new Promise((resolve, reject) => {
      client.once("connect", resolve);
      client.once("connect_error", reject);
    });
    await connected;

    const responseEvent = waitForSocketEvent(client, [
      "spin_result",
      "game_error",
    ]);
    client.emit("place_bet", {
      game: "roulette",
      bet: 10,
      choice: 17,
      requestId: "roulette-1",
    });
    const { event, data } = await responseEvent;
    assert.equal(event, "spin_result", data?.error);
    assert.equal(data.requestId, "roulette-1");
    assert.equal(data.game, "roulette");
    assert.ok(data.result.number >= 0 && data.result.number <= 36);
    assert.equal(data.result.choice, 17);
    assert.equal(data.payout, data.result.number === 17 ? 360 : 0);
    assert.equal(data.balance, 990 + data.payout);
  } finally {
    client.disconnect();
  }
});

test("settles a 10-line slot wager once and rejects an over-limit line bet", async () => {
  const stateResponse = await fetch(`${baseUrl}/api/state`);
  const cookie = stateResponse.headers.get("set-cookie").split(";")[0];
  const request = (bet) =>
    fetch(`${baseUrl}/api/play`, {
      method: "POST",
      headers: {
        Cookie: cookie,
        Origin: baseUrl,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        game: "slots",
        bet,
        requestId: `slot-line-bet-${bet}`,
      }),
    });

  const play = await request(3);
  assert.equal(play.status, 200);
  const response = await play.json();
  assert.equal(response.bet, 30);
  assert.equal(response.lineBet, 3);
  assert.equal(response.net, response.payout - 30);
  assert.equal(response.balance, 970 + response.payout);
  assert.equal(response.result.reels.length, 5);
  assert.ok(response.result.reels.every((reel) => reel.length === 3));
  assert.equal(response.result.bonusGrid.length, 3);

  const invalid = await request(11);
  assert.equal(invalid.status, 400);
  assert.match((await invalid.json()).error, /line bet.*1 to 10/i);
});

test("Fortune Slots settles the wheel and enforces the same ten-line wager limit", async () => {
  const stateResponse = await fetch(`${baseUrl}/api/state`);
  const cookie = stateResponse.headers.get("set-cookie").split(";")[0];
  const request = (bet) =>
    fetch(`${baseUrl}/api/play`, {
      method: "POST",
      headers: {
        Cookie: cookie,
        Origin: baseUrl,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        game: "fortune-slots",
        bet,
        requestId: `fortune-line-bet-${bet}`,
      }),
    });
  const play = await request(3);
  assert.equal(play.status, 200);
  const response = await play.json();
  assert.equal(response.bet, 30);
  assert.equal(response.lineBet, 3);
  assert.equal(
    response.payout,
    response.result.linePayout +
      response.result.bonusPayout +
      response.result.fortuneWheel.payout,
  );
  assert.equal(response.balance, 970 + response.payout);
  assert.equal(response.net, response.payout - 30);
  assert.equal((await request(11)).status, 400);
});

test("themed slot machines settle 10-line wagers and return cabinet metadata", async () => {
  const stateResponse = await fetch(`${baseUrl}/api/state`);
  const cookie = stateResponse.headers.get("set-cookie").split(";")[0];
  const themedIds = [
    "cosmic-slots",
    "pharaoh-slots",
    "dragon-slots",
    "cyber-slots",
    "pirate-slots",
    "western-slots",
  ];
  let expectedBalance = 1000;
  for (const machineId of themedIds) {
    const res = await fetch(`${baseUrl}/api/play`, {
      method: "POST",
      headers: {
        Cookie: cookie,
        Origin: baseUrl,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        game: machineId,
        bet: 2,
        fortune: true,
        requestId: `themed-${machineId}`,
      }),
    });
    assert.equal(res.status, 200, `${machineId} should settle cleanly`);
    const payload = await res.json();
    assert.equal(payload.bet, 20);
    assert.equal(payload.lineBet, 2);
    assert.equal(payload.result.machine, machineId);
    assert.equal(payload.result.reels.length, 5);
    assert.equal(payload.result.bonusGrid.length, 3);
    expectedBalance = expectedBalance - 20 + payload.payout;
    assert.equal(payload.balance, expectedBalance);
  }
});

test("serves VIP Slots Club route and formats USD & MXN Pesos rewards", async () => {
  const pageRes = await fetch(`${baseUrl}/slots-club`);
  assert.equal(pageRes.status, 200);
  const html = await pageRes.text();
  assert.match(html, /VIP Slots Club/i);
  assert.match(html, /MXN \(Pesos\)/);

  const sfxRes = await fetch(`${baseUrl}/slots-sfx.js`);
  assert.equal(sfxRes.status, 200);

  const stateRes = await fetch(`${baseUrl}/api/slots/progress`);
  assert.equal(stateRes.status, 200);
  const state = await stateRes.json();
  assert.equal(state.currencies.USD.creditRate, 0.25);
  assert.equal(state.currencies.MXN.creditRate, 5);
  const cookie = stateRes.headers.get("set-cookie").split(";")[0];

  const usdRes = await fetch(`${baseUrl}/api/play`, {
    method: "POST",
    headers: {
      Cookie: cookie,
      Origin: baseUrl,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      game: "cosmic-slots",
      bet: 2,
      currency: "USD",
      requestId: "club-usd-spin-1",
    }),
  });
  assert.equal(usdRes.status, 200);
  const usdPayload = await usdRes.json();
  assert.equal(usdPayload.currency, "USD");
  assert.equal(usdPayload.rewardMoney.bet.amount, 5);
  assert.match(usdPayload.rewardMoney.bet.formatted, /^\$5\.00 USD$/);
  assert.equal(typeof usdPayload.result.heatMultiplier, "number");
  assert.equal(typeof usdPayload.result.feverRespin.triggered, "boolean");

  const mxnRes = await fetch(`${baseUrl}/api/play`, {
    method: "POST",
    headers: {
      Cookie: cookie,
      Origin: baseUrl,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      game: "dragon-slots",
      bet: 2,
      currency: "MXN",
      requestId: "club-mxn-spin-1",
    }),
  });
  assert.equal(mxnRes.status, 200);
  const mxnPayload = await mxnRes.json();
  assert.equal(mxnPayload.currency, "MXN");
  assert.equal(mxnPayload.rewardMoney.bet.amount, 100);
  assert.match(mxnPayload.rewardMoney.bet.formatted, /^\$100\.00 MXN$/);
  assert.equal(
    mxnPayload.rewardMoney.balance.amount,
    Math.round(mxnPayload.balance * 5 * 100) / 100,
  );
});

test("settles Baccarat, Three Card Poker, Craps, and Roulette outside bets via /api/play", async () => {
  const stateResponse = await fetch(`${baseUrl}/api/state`);
  const cookie = stateResponse.headers.get("set-cookie").split(";")[0];
  const play = (body) =>
    fetch(`${baseUrl}/api/play`, {
      method: "POST",
      headers: {
        Cookie: cookie,
        Origin: baseUrl,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

  const baccarat = await play({
    game: "baccarat",
    bet: 10,
    choice: "player",
    requestId: "api-baccarat-1",
  });
  assert.equal(baccarat.status, 200);
  const baccaratData = await baccarat.json();
  assert.equal(baccaratData.result.game, "baccarat");
  assert.ok(["win", "lose", "push"].includes(baccaratData.result.outcome));

  const threecard = await play({
    game: "threecard",
    bet: 10,
    choice: "ante",
    requestId: "api-threecard-1",
  });
  assert.equal(threecard.status, 200);
  const threecardData = await threecard.json();
  assert.equal(threecardData.result.game, "threecard");
  assert.equal(threecardData.result.playerCards.length, 3);

  const craps = await play({
    game: "craps",
    bet: 10,
    choice: "pass",
    requestId: "api-craps-1",
  });
  assert.equal(craps.status, 200);
  const crapsData = await craps.json();
  assert.equal(crapsData.result.game, "craps");
  assert.ok(Array.isArray(crapsData.result.rolls) && crapsData.result.rolls.length >= 1);

  const rouletteOutside = await play({
    game: "roulette",
    bet: 10,
    choice: "red",
    requestId: "api-roulette-red-1",
  });
  assert.equal(rouletteOutside.status, 200);
  const rouletteData = await rouletteOutside.json();
  assert.equal(rouletteData.result.betType, "outside");
  assert.equal(rouletteData.result.choice, "red");
});

test("multi-number roulette deducts bet per pick, settles winning picks, and rejects duplicates or excess wagers", async () => {
  const stateResponse = await fetch(`${baseUrl}/api/state`);
  const cookie = stateResponse.headers.get("set-cookie").split(";")[0];
  const play = (body) =>
    fetch(`${baseUrl}/api/play`, {
      method: "POST",
      headers: {
        Cookie: cookie,
        Origin: baseUrl,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

  // Duplicate picks rejected without charging
  const dup = await play({
    game: "roulette",
    bet: 10,
    choice: [7, 17, 7],
    requestId: "api-roulette-dup-1",
  });
  assert.equal(dup.status, 400);

  // Total wager 50 * 25 = 1250 exceeds starting 1000 balance
  const tooHigh = await play({
    game: "roulette",
    bet: 50,
    choice: Array.from({ length: 25 }, (_, i) => i),
    requestId: "api-roulette-over-balance",
  });
  assert.equal(tooHigh.status, 400);
  const tooHighData = await tooHigh.json();
  assert.match(tooHighData.error, /total roulette wager/i);

  // Valid multi-number + outside spin: 4 picks * 10 = 40 deducted
  const multi = await play({
    game: "roulette",
    bet: 10,
    choice: [0, 7, 17, "red"],
    requestId: "api-roulette-multi-1",
  });
  assert.equal(multi.status, 200);
  const multiData = await multi.json();
  assert.equal(multiData.bet, 40);
  assert.equal(multiData.result.betType, "multi");
  assert.deepEqual(multiData.result.choices, [0, 7, 17, "red"]);
  assert.equal(multiData.balance, 1000 - 40 + multiData.payout);
});

test("connects via polling-first transport and validates reverse-proxy same-origin headers", async () => {
  assert.equal(
    isSameOrigin({
      headers: {
        origin: "https://preview.example.run.app",
        host: "localhost:3000",
        "x-forwarded-host": "preview.example.run.app:443",
      },
    }),
    true,
  );
  assert.equal(
    isSameOrigin({
      headers: {
        origin: "https://preview.example.run.app",
        host: "localhost:3000",
        forwarded: "proto=https;host=preview.example.run.app",
      },
    }),
    true,
  );
  assert.equal(
    isSameOrigin({
      headers: {
        origin: "https://attacker.invalid",
        host: "localhost:3000",
        "x-forwarded-host": "preview.example.run.app",
      },
    }),
    false,
  );

  const stateResponse = await fetch(`${baseUrl}/api/state`);
  const cookie = stateResponse.headers.get("set-cookie").split(";")[0];
  const pollingClient = createSocketClient(baseUrl, {
    transports: ["polling", "websocket"],
    tryAllTransports: true,
    extraHeaders: { Cookie: cookie, Origin: baseUrl },
    reconnection: false,
  });

  try {
    const initialBalance = new Promise((resolve, reject) => {
      pollingClient.once("balance_update", resolve);
      pollingClient.once("connect_error", reject);
    });
    assert.equal(await initialBalance, 1000);

    const result = waitForSocketEvent(pollingClient, ["spin_result", "game_error"]);
    pollingClient.emit("place_bet", {
      game: "coin",
      bet: 10,
      choice: "heads",
      requestId: "polling-coin-1",
    });
    const settled = await result;
    assert.equal(settled.event, "spin_result");
    assert.equal(settled.data.requestId, "polling-coin-1");
  } finally {
    pollingClient.disconnect();
  }
});

test("serves dedicated /login page, fixes auth minlength, and uses polling-first Socket.IO in /app.js", async () => {
  const loginPage = await fetch(`${baseUrl}/login`);
  assert.equal(loginPage.status, 200);
  const loginHtml = await loginPage.text();
  assert.match(loginHtml, /id="login-form"/);
  assert.match(loginHtml, /id="toggle-password"/);
  assert.match(loginHtml, /id="profile-admin-link"/);
  assert.doesNotMatch(loginHtml, /id="fill-demo-btn"|player@luckylounge\.demo/);

  const accountAlias = await fetch(`${baseUrl}/account`);
  assert.equal(accountAlias.status, 200);

  const loginScript = await fetch(`${baseUrl}/login.js`);
  assert.equal(loginScript.status, 200);
  assert.match(loginScript.headers.get("content-type"), /javascript/);

  const loginStyles = await fetch(`${baseUrl}/login.css`);
  assert.equal(loginStyles.status, 200);
  assert.match(loginStyles.headers.get("content-type"), /text\/css/);

  const appScript = await (await fetch(`${baseUrl}/app.js`)).text();
  assert.match(appScript, /transports:\s*\["polling",\s*"websocket"\]/);
  assert.match(appScript, /tryAllTransports:\s*true/);
  assert.match(appScript, /withCredentials:\s*true/);

  const adminScript = await (await fetch(`${baseUrl}/admin.js`)).text();
  assert.match(adminScript, /"baccarat"/);
  assert.match(adminScript, /"threecard"/);
  assert.match(adminScript, /"craps"/);
});

test("operator console requires admin authentication (admin or rios) to add credits, inspect stats, and shut down games", async () => {
  const priorToken = process.env.ADMIN_TOKEN;
  delete process.env.ADMIN_TOKEN;
  try {
    const adminPage = await fetch(`${baseUrl}/admin`);
    assert.equal(adminPage.status, 200);
    const adminHtml = await adminPage.text();
    assert.match(adminHtml, /<section id="dashboard" class="workspace" hidden>/);
    assert.match(adminHtml, /id="admin-login-form"/);
    assert.doesNotMatch(adminHtml, /id="bootstrap-form"/);

    const unauthMetrics = await fetch(`${baseUrl}/api/admin/metrics`, {
      headers: { Origin: baseUrl },
    });
    assert.equal(unauthMetrics.status, 401);

    const guestInit = await fetch(`${baseUrl}/api/state`);
    let riosCookie = guestInit.headers.get("set-cookie").split(";")[0];
    const riosLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { Cookie: riosCookie, Origin: baseUrl, "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: "rios", password: "12345678" }),
    });
    assert.equal(riosLogin.status, 200);
    riosCookie = riosLogin.headers.get("set-cookie").split(";")[0];

    const metricsRes = await fetch(`${baseUrl}/api/admin/metrics`, {
      headers: { Origin: baseUrl, Cookie: riosCookie },
    });
    assert.equal(metricsRes.status, 200);
    const metricsData = await metricsRes.json();
    assert.ok(metricsData.stats?.byGame);
    assert.ok(metricsData.controls);

    const addCreditRes = await fetch(`${baseUrl}/api/admin/credits`, {
      method: "POST",
      headers: { Origin: baseUrl, Cookie: riosCookie, "Content-Type": "application/json" },
      body: JSON.stringify({
        identifier: "rios",
        amount: 100,
        note: "Direct operator grant",
      }),
    });
    assert.equal(addCreditRes.status, 200);
    const creditBody = await addCreditRes.json();
    assert.equal(creditBody.adjustment.amount, 100);

    const shutdownRes = await fetch(`${baseUrl}/api/admin/game-toggle`, {
      method: "PUT",
      headers: { Origin: baseUrl, Cookie: riosCookie, "Content-Type": "application/json" },
      body: JSON.stringify({ game: "craps", disabled: true }),
    });
    assert.equal(shutdownRes.status, 200);
    assert.ok((await shutdownRes.json()).disabledGames.includes("craps"));

    const reopenRes = await fetch(`${baseUrl}/api/admin/game-toggle`, {
      method: "PUT",
      headers: { Origin: baseUrl, Cookie: riosCookie, "Content-Type": "application/json" },
      body: JSON.stringify({ game: "craps", disabled: false }),
    });
    assert.equal(reopenRes.status, 200);

    const usersRes = await fetch(`${baseUrl}/api/admin/users`, {
      headers: { Origin: baseUrl, Cookie: riosCookie },
    });
    assert.equal(usersRes.status, 200);
    const usersData = await usersRes.json();
    assert.ok(Array.isArray(usersData.users) && usersData.users.length >= 3);
    assert.ok(Array.isArray(usersData.adjustments) && usersData.adjustments.length >= 1);
  } finally {
    if (priorToken === undefined) delete process.env.ADMIN_TOKEN;
    else process.env.ADMIN_TOKEN = priorToken;
  }
});

test("cashier wallet serves /wallet, saves masked cards and banks per user, applies refill bonuses, and settles withdrawals", async () => {
  for (const path of ["/wallet", "/cashier", "/wallet.css", "/wallet.js"]) {
    const res = await fetch(`${baseUrl}${path}`);
    assert.equal(res.status, 200);
  }

  let cookie = (await fetch(`${baseUrl}/api/state`)).headers.get("set-cookie").split(";")[0];
  const call = (path, body, method = body === undefined ? "GET" : "POST") =>
    fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        Cookie: cookie,
        Origin: baseUrl,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });

  assert.equal((await call("/api/wallet")).status, 401);

  const regA = await call("/api/auth/register", {
    email: `cashier-a-${Date.now()}@example.test`,
    password: "a-unique-password-123",
    displayName: "Cashier Player",
    leaderboardOptIn: false,
  });
  assert.equal(regA.status, 201);
  cookie = regA.headers.get("set-cookie").split(";")[0];

  // Rejects full PAN instead of last 4 digits
  const fullPanRes = await call("/api/wallet/methods", {
    type: "card",
    brand: "Visa",
    holderName: "Cashier Player",
    last4: "4242424242424242",
    expiry: "08/28",
  });
  assert.equal(fullPanRes.status, 400);

  // Save card & checking account
  const cardRes = await call("/api/wallet/methods", {
    type: "card",
    brand: "Visa",
    holderName: "Cashier Player",
    last4: "4242",
    expiry: "08/28",
    label: "Everyday Visa",
    setDefault: true,
  });
  assert.equal(cardRes.status, 201);
  const cardData = await cardRes.json();
  assert.equal(cardData.method.last4, "4242");
  assert.equal(cardData.method.isDefault, true);

  const bankRes = await call("/api/wallet/methods", {
    type: "bank",
    brand: "Checking",
    holderName: "Cashier Player",
    last4: "8891",
    label: "Main Checking",
  });
  assert.equal(bankRes.status, 201);
  const bankId = (await bankRes.json()).method.id;

  // Deposit 500 credits (+5% = +25 bonus credits => +525 total, starting 1000 => 1525)
  const depositRes = await call("/api/wallet/transfer", {
    kind: "deposit",
    amount: 500,
    currency: "USD",
    methodId: cardData.method.id,
    requestId: "cashier-dep-1",
  });
  assert.equal(depositRes.status, 200);
  const depositData = await depositRes.json();
  assert.equal(depositData.balance, 1525);
  assert.equal(depositData.transaction.bonusAmount, 25);
  assert.equal(depositData.transaction.methodLabel, "Visa •••• 4242");

  // Idempotent replay
  const replayRes = await call("/api/wallet/transfer", {
    kind: "deposit",
    amount: 500,
    currency: "USD",
    methodId: cardData.method.id,
    requestId: "cashier-dep-1",
  });
  assert.equal(replayRes.status, 200);
  assert.equal((await replayRes.json()).duplicate, true);

  // Withdraw 300 credits to saved bank account (1525 - 300 = 1225)
  const withdrawRes = await call("/api/wallet/transfer", {
    kind: "withdrawal",
    amount: 300,
    currency: "USD",
    methodId: bankId,
    requestId: "cashier-wd-1",
  });
  assert.equal(withdrawRes.status, 200);
  const withdrawData = await withdrawRes.json();
  assert.equal(withdrawData.balance, 1225);
  assert.equal(withdrawData.transaction.methodLabel, "Checking •••• 8891");

  // Insufficient funds rejected
  const overdrawRes = await call("/api/wallet/transfer", {
    kind: "withdrawal",
    amount: 5000,
    currency: "USD",
    methodId: bankId,
    requestId: "cashier-wd-too-much",
  });
  assert.equal(overdrawRes.status, 409);

  // Another user cannot access or delete Player A's saved bank account
  const logout = await call("/api/auth/logout", {});
  cookie = logout.headers.get("set-cookie").split(";")[0];
  const regB = await call("/api/auth/register", {
    email: `cashier-b-${Date.now()}@example.test`,
    password: "a-unique-password-123",
    displayName: "Other Player",
    leaderboardOptIn: false,
  });
  cookie = regB.headers.get("set-cookie").split(";")[0];

  const crossDelete = await call(`/api/wallet/methods/${bankId}`, undefined, "DELETE");
  assert.equal(crossDelete.status, 404);

  const crossUse = await call("/api/wallet/transfer", {
    kind: "deposit",
    amount: 100,
    currency: "USD",
    methodId: bankId,
    requestId: "cashier-cross-use",
  });
  assert.equal(crossUse.status, 404);
});

test("state-aware menu hides Operator from player routes while separating guest play, user auth, and Operator Console", async () => {
  for (const route of ["/", "/slots-club", "/table-room", "/wallet", "/login"]) {
    const html = await (await fetch(`${baseUrl}${route}`)).text();
    const navMatch = html.match(/<nav class="lounge-route-nav"[\s\S]*?<\/nav>/);
    assert.ok(navMatch, `Expected top navigation on ${route}`);
    assert.doesNotMatch(navMatch[0], /href="\/admin"/, `Player nav on ${route} must not expose Operator`);
    assert.match(navMatch[0], /data-nav-wallet/);
    assert.match(navMatch[0], /data-nav-account/);
  }

  const walletHtml = await (await fetch(`${baseUrl}/wallet`)).text();
  assert.doesNotMatch(walletHtml, /id="guest-fill-demo"|player@luckylounge\.demo/);

  // Operator Console requires admin sign-in and omits player bankroll/wallet controls
  const adminHtml = await (await fetch(`${baseUrl}/admin`)).text();
  assert.match(adminHtml, /Administrator Access/);
  assert.doesNotMatch(adminHtml, /href="\/wallet"/);
  assert.doesNotMatch(adminHtml, /data-global-balance/);

  // Guest session: plays games with demo credits, blocked from Wallet & daily rewards
  const initRes = await fetch(`${baseUrl}/api/state`);
  const initState = await initRes.json();
  assert.equal(initState.authenticated, false);
  assert.equal(initState.displayName ?? null, null);
  let cookie = initRes.headers.get("set-cookie").split(";")[0];

  const guestCall = (path, body, method = body === undefined ? "GET" : "POST") =>
    fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        Cookie: cookie,
        Origin: baseUrl,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });

  assert.equal((await guestCall("/api/wallet")).status, 401);
  assert.equal((await guestCall("/api/rewards/daily", {})).status, 401);

  const guestPlayRes = await guestCall("/api/play", {
    game: "coin",
    bet: 10,
    choice: "heads",
    requestId: `guest-coin-${Date.now()}`,
  });
  assert.equal(guestPlayRes.status, 200);

  // Sign in as seeded non-admin Test User with 4,000 credits ($1,000.00 USD / DLL)
  const loginRes = await guestCall("/api/auth/login", {
    identifier: "test",
    password: "test",
  });
  assert.equal(loginRes.status, 200);
  const loginData = await loginRes.json();
  assert.equal(loginData.account.displayName, "Test User");
  assert.equal(loginData.account.role, "user");
  assert.equal(loginData.balance, 4000);
  assert.equal(loginData.currency, "USD");
  cookie = loginRes.headers.get("set-cookie").split(";")[0];

  const authedState = await (await guestCall("/api/state")).json();
  assert.equal(authedState.authenticated, true);
  assert.equal(authedState.displayName, "Test User");
  assert.equal(authedState.role, "user");
  assert.equal((await guestCall("/api/wallet")).status, 200);
  assert.equal((await guestCall("/api/rewards/daily", {})).status, 200);

  const themeCss = await (await fetch(`${baseUrl}/lounge-theme.css`)).text();
  assert.match(themeCss, /\[hidden\]\s*\{\s*display:\s*none\s*!important;/);
});

test("table room leads with visual Table Games Gallery before entering a live table stage", async () => {
  const html = await (await fetch(`${baseUrl}/table-room`)).text();
  assert.match(html, /data-room-view="gallery"/);
  assert.match(html, /id="table-gallery-view"/);
  assert.match(html, /id="table-stage-view"[^>]*\bhidden\b/);
  assert.match(html, /id="back-to-gallery-btn"/);
  for (const game of ["blackjack", "baccarat", "roulette", "poker", "threecard", "craps", "dice", "coin"]) {
    assert.match(html, new RegExp(`data-gallery-game="${game}"`));
  }
  const clientCode = await (await fetch(`${baseUrl}/client/app.js`)).text();
  assert.match(clientCode, /function enterTableGame/);
  assert.match(clientCode, /function returnToTableGallery/);
  const roomCss = await (await fetch(`${baseUrl}/client/styles.css`)).text();
  assert.match(roomCss, /\.table-gallery-grid/);
});

test("non-users can play Slots Club and Table Room games via HTTP and Socket.IO without signing in or creating an account", async () => {
  const initRes = await fetch(`${baseUrl}/api/state`);
  assert.equal(initRes.status, 200);
  const initState = await initRes.json();
  assert.equal(initState.authenticated, false);
  const cookie = initRes.headers.get("set-cookie").split(";")[0];
  const sessionId = cookie.split("=")[1];

  const headers = {
    Cookie: cookie,
    Origin: baseUrl,
    "Content-Type": "application/json",
  };

  // Slots Club progress & themed slot spin work without login
  const slotsProgress = await fetch(`${baseUrl}/api/slots/progress`, {
    headers: { Cookie: cookie, Origin: baseUrl },
  });
  assert.equal(slotsProgress.status, 200);

  for (const body of [
    { game: "cosmic-slots", bet: 1, requestId: `guest-cosmic-${Date.now()}` },
    { game: "baccarat", bet: 10, choice: "player", requestId: `guest-bacc-${Date.now()}` },
    { game: "roulette", bet: 5, choice: "red", requestId: `guest-roul-${Date.now()}` },
    { game: "craps", bet: 10, choice: "pass", requestId: `guest-craps-${Date.now()}` },
    { game: "threecard", bet: 10, choice: "ante", requestId: `guest-3card-${Date.now()}` },
    { game: "dice", bet: 10, choice: 3, requestId: `guest-dice-${Date.now()}` },
    { game: "coin", bet: 10, choice: "heads", requestId: `guest-coin-${Date.now()}` },
  ]) {
    const res = await fetch(`${baseUrl}/api/play`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });
    assert.equal(res.status, 200, `Guest /api/play should succeed for ${body.game}`);
  }

  // Table Room Socket.IO games (Blackjack + Video Poker + Roulette) work without login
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

    const bjDeal = await new Promise((resolve) => {
      const finish = (payload) => resolve(payload);
      client.once("blackjack_start", finish);
      client.once("blackjack_over", finish);
      client.emit("blackjack_deal", { bet: 10, requestId: `guest-bj-${Date.now()}` });
    });
    assert.ok(bjDeal.state);

    if (!bjDeal.state.finished) {
      await new Promise((resolve) => {
        client.once("blackjack_over", resolve);
        client.once("blackjack_update", resolve);
        client.emit("blackjack_action", { action: "stand", requestId: `guest-bj-stand-${Date.now()}` });
      });
    }

    const vpDeal = await new Promise((resolve) => {
      client.once("video_poker_start", resolve);
      client.emit("video_poker_deal", { bet: 10, requestId: `guest-vp-${Date.now()}` });
    });
    assert.equal(vpDeal.state.cards.length, 5);

    const vpDraw = await new Promise((resolve) => {
      client.once("video_poker_result", resolve);
      client.emit("video_poker_draw", { holds: [0, 1], requestId: `guest-vp-draw-${Date.now()}` });
    });
    assert.equal(vpDraw.state.cards.length, 5);
  } finally {
    client.disconnect();
  }

  // Guest demo refill rejects when balance >= 100, and resets to 1000 when balance drops below 100
  const earlyRefill = await fetch(`${baseUrl}/api/guest/refill`, {
    method: "POST",
    headers,
    body: "{}",
  });
  assert.equal(earlyRefill.status, 409);

  store.resetGuestBalance(sessionId, 25);
  const refillRes = await fetch(`${baseUrl}/api/guest/refill`, {
    method: "POST",
    headers,
    body: "{}",
  });
  assert.equal(refillRes.status, 200);
  const refillData = await refillRes.json();
  assert.equal(refillData.balance, 1000);
  assert.equal(refillData.authenticated, false);

  const shellCode = await (await fetch(`${baseUrl}/lounge-shell.js`)).text();
  assert.match(shellCode, /inFlightRefresh/);
  const clubHtml = await (await fetch(`${baseUrl}/slots-club`)).text();
  assert.match(clubHtml, /id="club-guest-refill"/);
  const roomHtml = await (await fetch(`${baseUrl}/table-room`)).text();
  assert.match(roomHtml, /id="guest-refill-btn"/);
});

test("guest-only VIP Welcome page serves returns comparison, calculator, registration form, and guest-only nav links", async () => {
  for (const path of ["/welcome", "/join"]) {
    const res = await fetch(`${baseUrl}${path}`);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /id="welcome-register-form"/);
    assert.match(html, /3:2/);
    assert.match(html, /2\.70%/);
    assert.match(html, /\+15%/);
    assert.match(html, /Demo only\. Credits have no cash value\./);
    assert.match(html, /vip_welcome_vault_1796670832507\.jpg/);
    assert.match(html, /emerald_vip_table_1796670831843\.jpg/);

    const navMatch = html.match(/<nav class="lounge-route-nav"[\s\S]*?<\/nav>/);
    assert.ok(navMatch);
    assert.doesNotMatch(navMatch[0], /href="\/admin"/);
    assert.match(navMatch[0], /data-nav-wallet/);
    assert.match(navMatch[0], /data-nav-account/);
    assert.match(navMatch[0], /href="\/welcome"[^>]*data-guest-only/);
  }

  for (const asset of [
    "/welcome.css",
    "/welcome.js",
    "/src/assets/images/vip_welcome_vault_1796670832507.jpg",
    "/src/assets/images/emerald_vip_table_1796670831843.jpg",
  ]) {
    const assetRes = await fetch(`${baseUrl}${asset}`);
    assert.equal(assetRes.status, 200, `Expected ${asset} to serve HTTP 200`);
  }

  const welcomeJs = await (await fetch(`${baseUrl}/welcome.js`)).text();
  assert.match(welcomeJs, /\/api\/auth\/register/);
  assert.match(welcomeJs, /window\.location\.replace\("\/"\)/);

  for (const route of ["/", "/slots-club", "/table-room", "/wallet", "/login"]) {
    const html = await (await fetch(`${baseUrl}${route}`)).text();
    assert.match(html, /href="\/welcome"[^>]*data-guest-only/, `Expected guest-only VIP Welcome link on ${route}`);
  }

  const loungeHtml = await (await fetch(`${baseUrl}/`)).text();
  assert.match(loungeHtml, /id="guest-welcome-spotlight"[^>]*data-guest-only/);

  const adminHtml = await (await fetch(`${baseUrl}/admin`)).text();
  assert.doesNotMatch(adminHtml, /href="\/welcome"/);
});

test("supports 5x4 variance slot machines with accurate line counts and reel dimensions", async () => {
  const stateRes = await fetch(`${baseUrl}/api/slots/progress`);
  assert.equal(stateRes.status, 200);
  const cookie = stateRes.headers.get("set-cookie").split(";")[0];

  const cases = [
    { game: "roaring-forties", lineBet: 1, expectedBet: 40, expectedLines: 40 },
    { game: "aztec-temple", lineBet: 2, expectedBet: 50, expectedLines: 25 },
    { game: "cyber-vault", lineBet: 1, expectedBet: 30, expectedLines: 30 },
  ];

  for (const item of cases) {
    const res = await fetch(`${baseUrl}/api/play`, {
      method: "POST",
      headers: {
        Cookie: cookie,
        Origin: baseUrl,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        game: item.game,
        bet: item.lineBet,
        requestId: `variance-${item.game}-${Date.now()}`,
      }),
    });
    assert.equal(res.status, 200, `Expected ${item.game} spin to succeed`);
    const payload = await res.json();
    assert.equal(payload.bet, item.expectedBet);
    assert.equal(payload.lineBet, item.lineBet);
    assert.equal(payload.result.machine, item.game);
    assert.equal(payload.result.paylineCount, item.expectedLines);
    assert.ok(Array.isArray(payload.result.paylines));
    assert.equal(payload.result.reels.length, 5);
    for (const column of payload.result.reels) {
      assert.equal(column.length, 4, `${item.game} should deal 4 rows per reel`);
    }
  }
});

test("derives USD vs MXN currency from account country, supports optional profile override, and omits header currency switches", async () => {
  const email = `mx-player-${Date.now()}@luckylounge.demo`;
  const password = "DemoPlayer!2026";
  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { Origin: baseUrl, "Content-Type": "application/json" },
    body: JSON.stringify({
      email,
      password,
      displayName: "AztecAce",
      country: "MX",
    }),
  });
  assert.equal(regRes.status, 201);
  const regData = await regRes.json();
  assert.equal(regData.account.country, "MX");
  assert.equal(regData.account.currency, "MXN");
  assert.equal(regData.currency, "MXN");

  const cookie = regRes.headers.get("set-cookie").split(";")[0];

  const stateRes = await fetch(`${baseUrl}/api/state`, {
    headers: { Cookie: cookie, Origin: baseUrl },
  });
  assert.equal(stateRes.status, 200);
  const stateData = await stateRes.json();
  assert.equal(stateData.country, "MX");
  assert.equal(stateData.currency, "MXN");
  assert.equal(stateData.preferredCurrency, null);

  // Override display currency to USD in user profile
  const overrideRes = await fetch(`${baseUrl}/api/account/profile`, {
    method: "POST",
    headers: {
      Cookie: cookie,
      Origin: baseUrl,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      displayName: "AztecAce",
      leaderboardOptIn: true,
      country: "MX",
      preferredCurrency: "USD",
    }),
  });
  assert.equal(overrideRes.status, 200);
  const overrideData = await overrideRes.json();
  assert.equal(overrideData.account.preferredCurrency, "USD");
  assert.equal(overrideData.currency, "USD");

  // Clearing optional override returns to MX -> MXN automatic currency
  const autoRes = await fetch(`${baseUrl}/api/account/profile`, {
    method: "POST",
    headers: {
      Cookie: cookie,
      Origin: baseUrl,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      displayName: "AztecAce",
      leaderboardOptIn: true,
      country: "MX",
      preferredCurrency: "",
    }),
  });
  assert.equal(autoRes.status, 200);
  const autoData = await autoRes.json();
  assert.equal(autoData.account.preferredCurrency, null);
  assert.equal(autoData.currency, "MXN");

  // Re-login with US country updates auto currency to USD
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { Origin: baseUrl, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, country: "US" }),
  });
  assert.equal(loginRes.status, 200);
  const loginData = await loginRes.json();
  assert.equal(loginData.account.country, "US");
  assert.equal(loginData.account.currency, "USD");

  // Verify no currency switcher exists in page headers while Slots Club serves variance showcase
  for (const route of ["/", "/slots-club", "/wallet", "/login", "/architecture", "/welcome", "/table-room"]) {
    const html = await (await fetch(`${baseUrl}${route}`)).text();
    assert.doesNotMatch(html, /class="currency-switch"/, `Header on ${route} must not render currency-switch`);
  }

  const clubHtml = await (await fetch(`${baseUrl}/slots-club`)).text();
  assert.match(clubHtml, /Roaring Forties/);
  assert.match(clubHtml, /Aztec Sun Temple/);
  assert.match(clubHtml, /Cyber Neon Vault/);
  assert.match(clubHtml, /id="variance-marquee"/);
  assert.match(clubHtml, /id="variance-hud"/);

  const loginHtml = await (await fetch(`${baseUrl}/login`)).text();
  assert.match(loginHtml, /id="login-country"/);
  assert.match(loginHtml, /id="profile-country"/);
  assert.match(loginHtml, /id="profile-currency"/);
});

test("Slots Club serves full-screen arcade mode, dropdown widgets, and responsive viewport fit rules", async () => {
  const html = await (await fetch(`${baseUrl}/slots-club`)).text();
  assert.match(html, /id="club-fullscreen-btn"/);
  assert.match(html, /id="cabinet-fullscreen-btn"/);
  assert.match(html, /id="variance-fullscreen-btn"/);
  assert.match(html, /id="club-fs-hud"/);
  assert.match(html, /id="club-fs-exit-btn"/);
  assert.match(html, /id="club-machines-dropdown"/);
  assert.match(html, /id="club-sidebar-drawer"/);
  assert.match(html, /data-panel-toggle="machines"/);
  assert.match(html, /data-panel-toggle="widgets"/);
  assert.match(html, /data-panel-toggle="audio"/);

  const css = await (await fetch(`${baseUrl}/slots-club.css`)).text();
  assert.match(css, /body\.club-fullscreen\s+\.club-shell/);
  assert.match(css, /body\.club-fullscreen\s+\.reel-stage-frame/);
  assert.match(css, /100dvh/);
  assert.match(css, /@media \(max-height: 820px\)/);
  assert.match(css, /@media \(max-width: 700px\)/);

  const js = await (await fetch(`${baseUrl}/slots-club.js`)).text();
  assert.match(js, /toggleFullscreen/);
  assert.match(js, /setActivePanel/);
  assert.match(js, /syncTurboAndWheelUi/);
});

test("supports Jungle, Norse, Neon Royale, Lounge Vault 777, and Tenochtitlan slot machines, particle engine, and 15-cabinet Slots Club UI", async () => {
  const clubHtml = await (await fetch(`${baseUrl}/slots-club`)).text();
  assert.match(clubHtml, /All Slots \(15\)/);
  assert.match(clubHtml, /5×4 Variance \(5\)/);
  assert.match(clubHtml, /5×3 Signature \(9\)/);
  assert.match(clubHtml, /data-gallery-machine="jungle"/);
  assert.match(clubHtml, /data-gallery-machine="norse"/);
  assert.match(clubHtml, /data-gallery-machine="neon"/);
  assert.match(clubHtml, /data-gallery-machine="loungevault"/);
  assert.match(clubHtml, /data-gallery-machine="tenochtitlan"/);
  assert.match(clubHtml, /slot_machine_neon_1797013645520\.jpg/);
  assert.match(clubHtml, /slot_cabinet_jungle_1797013646763\.jpg/);
  assert.match(clubHtml, /slot_cabinet_norse_1797013648097\.jpg/);
  assert.match(clubHtml, /slot_cabinet_tenochtitlan\.svg/);
  assert.match(clubHtml, /id="slots-particle-canvas"/);

  const indexHtml = await (await fetch(`${baseUrl}/`)).text();
  assert.match(indexHtml, /15 CABINETS · DEDICATED SLOTS LOBBY/);
  assert.match(indexHtml, /Neon Royale Jackpot/);
  assert.match(indexHtml, /Jungle Temple Riches/);
  assert.match(indexHtml, /Asgard Thunder Reels/);
  assert.match(indexHtml, /Lounge Vault 777/);
  assert.match(indexHtml, /Tenochtitlan: Sun Stone/);
  assert.match(indexHtml, /slot_machine_neon_1797013645520\.jpg/);
  assert.match(indexHtml, /slot_cabinet_tenochtitlan\.svg/);

  for (const svgPath of [
    "/src/assets/images/slot_cabinet_jungle.svg",
    "/src/assets/images/slot_cabinet_norse.svg",
    "/src/assets/images/slot_machine_neon.svg",
    "/src/assets/images/slot_cabinet_tenochtitlan.svg",
  ]) {
    const svgText = await (await fetch(`${baseUrl}${svgPath}`)).text();
    assert.doesNotMatch(svgText, /\bw="/, `${svgPath} should use valid width= attributes`);
    assert.match(svgText, /viewBox="0 0 640 480"/);
  }

  const clubJs = await (await fetch(`${baseUrl}/slots-club.js`)).text();
  assert.doesNotMatch(clubJs, /\bneon:\s*"cyber"/);
  assert.match(clubJs, /slot_machine_neon_1797013645520\.jpg/);
  assert.match(clubJs, /SlotsParticleEngine/);
  assert.match(clubJs, /particleFx\?\.burst/);

  const particlesJs = await (await fetch(`${baseUrl}/slots-particles.js`)).text();
  assert.match(particlesJs, /jungle:/);
  assert.match(particlesJs, /norse:/);
  assert.match(particlesJs, /neon:/);
  assert.match(particlesJs, /tenochtitlan:/);

  const sfxJs = await (await fetch(`${baseUrl}/slots-sfx.js`)).text();
  assert.match(sfxJs, /jungle:/);
  assert.match(sfxJs, /norse:/);
  assert.match(sfxJs, /neon:/);
  assert.match(sfxJs, /tenochtitlan:/);

  const stateRes = await fetch(`${baseUrl}/api/slots/progress`);
  assert.equal(stateRes.status, 200);
  const cookie = stateRes.headers.get("set-cookie").split(";")[0];

  const cases = [
    { game: "jungle-slots", lineBet: 1, expectedBet: 10, expectedLines: 10, expectedRows: 3 },
    { game: "norse-slots", lineBet: 1, expectedBet: 15, expectedLines: 15, expectedRows: 3 },
    { game: "tenochtitlan-sun-stone", lineBet: 1, expectedBet: 20, expectedLines: 20, expectedRows: 3 },
    { game: "neon-royale", lineBet: 1, expectedBet: 40, expectedLines: 40, expectedRows: 4 },
  ];

  for (const item of cases) {
    const res = await fetch(`${baseUrl}/api/play`, {
      method: "POST",
      headers: {
        Cookie: cookie,
        Origin: baseUrl,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        game: item.game,
        bet: item.lineBet,
        requestId: `new-slot-${item.game}-${Date.now()}`,
      }),
    });
    assert.equal(res.status, 200, `Expected ${item.game} spin to succeed`);
    const payload = await res.json();
    assert.equal(payload.bet, item.expectedBet);
    assert.equal(payload.result.machine, item.game);
    assert.equal(payload.result.paylineCount, item.expectedLines);
    assert.equal(payload.result.reels.length, 5);
    for (const column of payload.result.reels) {
      assert.equal(column.length, item.expectedRows);
    }
  }
});

test("hides credits while signed out across Slots Club and Table Room and isolates user profiles and scopeKeys", async () => {
  const guestAccount = await (await fetch(`${baseUrl}/api/account`)).json();
  assert.equal(guestAccount.authenticated, false);
  assert.equal(Object.hasOwn(guestAccount, "balance"), false);

  const guestState = await (await fetch(`${baseUrl}/api/state`)).json();
  assert.equal(guestState.authenticated, false);
  assert.equal(guestState.scopeKey, undefined);

  const clubHtml = await (await fetch(`${baseUrl}/slots-club`)).text();
  assert.match(clubHtml, /class="route-balance-readout club-balance-box" data-auth-only hidden/);
  assert.match(clubHtml, /class="fs-hud-center" data-auth-only hidden/);
  assert.match(clubHtml, /class="variance-stat-block" data-auth-only hidden/);

  const roomHtml = await (await fetch(`${baseUrl}/table-room`)).text();
  assert.match(roomHtml, /class="route-balance-readout" data-auth-only hidden/);
  assert.match(roomHtml, /class="balance-box" data-auth-only hidden/);

  const clubJs = await (await fetch(`${baseUrl}/slots-club.js`)).text();
  assert.match(clubJs, /shell\?\.getUserScope\?\.\(\)/);
  assert.match(clubJs, /isAuthenticated/);

  const artifactsJs = await (await fetch(`${baseUrl}/client/artifacts.js`)).text();
  assert.match(artifactsJs, /getUserScope/);
  const roomJs = await (await fetch(`${baseUrl}/client/app.js`)).text();
  assert.match(roomJs, /getUserScope/);

  // Register two separate accounts and verify strict profile/balance/scopeKey isolation
  const ts = Date.now();
  const regA = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { Origin: baseUrl, "Content-Type": "application/json" },
    body: JSON.stringify({
      email: `user-a-${ts}@luckylounge.demo`,
      password: "PasswordA!2026",
      displayName: "PlayerA",
      country: "US",
    }),
  });
  assert.equal(regA.status, 201);
  const cookieA = regA.headers.get("set-cookie").split(";")[0];

  const regB = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { Origin: baseUrl, "Content-Type": "application/json" },
    body: JSON.stringify({
      email: `user-b-${ts}@luckylounge.demo`,
      password: "PasswordB!2026",
      displayName: "PlayerB",
      country: "MX",
    }),
  });
  assert.equal(regB.status, 201);
  const cookieB = regB.headers.get("set-cookie").split(";")[0];

  const stateA = await (await fetch(`${baseUrl}/api/state`, { headers: { Cookie: cookieA } })).json();
  const stateB = await (await fetch(`${baseUrl}/api/state`, { headers: { Cookie: cookieB } })).json();
  assert.ok(stateA.scopeKey);
  assert.ok(stateB.scopeKey);
  assert.notEqual(stateA.scopeKey, stateB.scopeKey);
  assert.equal(stateA.displayName, "PlayerA");
  assert.equal(stateB.displayName, "PlayerB");

  const progressA = await (await fetch(`${baseUrl}/api/slots/progress`, { headers: { Cookie: cookieA } })).json();
  assert.equal(progressA.scopeKey, stateA.scopeKey);

  const profileRes = await fetch(`${baseUrl}/api/account/profile`, {
    method: "POST",
    headers: { Cookie: cookieA, Origin: baseUrl, "Content-Type": "application/json" },
    body: JSON.stringify({
      displayName: "PlayerA-Updated",
      leaderboardOptIn: false,
      country: "MX",
      preferredCurrency: "MXN",
    }),
  });
  assert.equal(profileRes.status, 200);
  const profileData = await profileRes.json();
  assert.equal(profileData.account.displayName, "PlayerA-Updated");
  assert.equal(profileData.account.country, "MX");
  assert.equal(profileData.currency, "MXN");
  assert.equal(typeof profileData.balance, "number");

  // Confirm Player B stayed untouched
  const stateBAfter = await (await fetch(`${baseUrl}/api/state`, { headers: { Cookie: cookieB } })).json();
  assert.equal(stateBAfter.displayName, "PlayerB");
});

test("centers Slots Club and Table Room games and expands stages into available viewport space", async () => {
  const clubCss = await (await fetch(`${baseUrl}/slots-club.css`)).text();
  assert.match(clubCss, /\.club-shell\s*\{[^}]*width:\s*min\(1520px,/);
  assert.match(clubCss, /\.club-arena\s*\{[^}]*justify-items:\s*center;/);
  assert.match(clubCss, /\.club-cabinet\s*\{[^}]*width:\s*min\(100%,\s*1340px\);[^}]*margin:\s*0 auto;/);
  assert.match(clubCss, /body\.club-fullscreen\s+\.club-arena\s*\{[^}]*width:\s*min\(1640px,/);

  const roomCss = await (await fetch(`${baseUrl}/client/styles.css`)).text();
  assert.match(roomCss, /--table-stage-width:\s*min\(100%,\s*1240px\);/);
  assert.match(roomCss, /\.table-stage-view\s*\{[^}]*align-items:\s*center;/);
  assert.match(roomCss, /body\.game-room\s+\.game-card\s*\{[^}]*width:\s*min\(1520px,\s*100%\);/);
  assert.doesNotMatch(roomCss, /887px/);

  const roomJs = await (await fetch(`${baseUrl}/client/app.js`)).text();
  assert.match(roomJs, /Phaser\.Scale\.CENTER_BOTH/);
});

test("Slots Club runtime fixes cover variance refill/stop controls, free spins at zero credits, particle resize, and volume sync", async () => {
  const clubHtml = await (await fetch(`${baseUrl}/slots-club`)).text();
  assert.match(clubHtml, /id="variance-guest-refill"/);

  const clubJs = await (await fetch(`${baseUrl}/slots-club.js`)).text();
  assert.match(clubJs, /updateReelColumn/);
  assert.match(clubJs, /pendingAutoAfterWheel/);
  assert.match(clubJs, /varianceGuestRefillBtn/);
  assert.match(clubJs, /FIXED PAYLINES · TAP ANY REEL TO STOP/);
  assert.match(clubJs, /if \(!progressRes\.ok \|\| typeof data\.balance !== "number"\)/);

  const particlesJs = await (await fetch(`${baseUrl}/slots-particles.js`)).text();
  assert.match(particlesJs, /ResizeObserver/);
  assert.match(particlesJs, /rect\.width >= 2 && rect\.height >= 2/);

  const sfxJs = await (await fetch(`${baseUrl}/slots-sfx.js`)).text();
  assert.match(sfxJs, /lucky-slots-volume/);
  assert.match(sfxJs, /Math\.round\(volume \* 100\)/);
});

test("bankroll count-up and gold pulse animate upward increases safely without leaking across guests or users", async () => {
  const [shellSource, navCss, walletJs, clubJs, roomJs, loungeJs] = await Promise.all([
    fetch(`${baseUrl}/lounge-shell.js`).then((r) => r.text()),
    fetch(`${baseUrl}/shared-nav.css`).then((r) => r.text()),
    fetch(`${baseUrl}/wallet.js`).then((r) => r.text()),
    fetch(`${baseUrl}/slots-club.js`).then((r) => r.text()),
    fetch(`${baseUrl}/client/app.js`).then((r) => r.text()),
    fetch(`${baseUrl}/app.js`).then((r) => r.text()),
  ]);

  assert.match(navCss, /@keyframes ll-bankroll-text-pulse/);
  assert.match(navCss, /\.ll-bankroll-pulse/);
  assert.match(navCss, /\.ll-bankroll-card-pulse/);
  assert.match(walletJs, /animateBalanceElement/);
  assert.match(clubJs, /animateBalanceElement/);
  assert.match(roomJs, /animateBalanceElement/);
  assert.match(loungeJs, /animateBalanceElement/);

  function createFakeClassList() {
    const set = new Set();
    return {
      add: (...names) => names.forEach((n) => set.add(n)),
      remove: (...names) => names.forEach((n) => set.delete(n)),
      toggle: (name, force) => (force ? set.add(name) : set.delete(name)),
      contains: (name) => set.has(name),
    };
  }

  const cardEl = { classList: createFakeClassList() };
  const balEl = {
    textContent: "—",
    offsetWidth: 100,
    classList: createFakeClassList(),
    closest: () => cardEl,
  };

  let nowMs = 1000;
  let nextRafId = 1;
  const rafQueue = new Map();
  const storage = new Map();
  const fakeWindow = {
    location: { pathname: "/wallet" },
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
    },
    matchMedia: () => ({ matches: false }),
    performance: { now: () => nowMs },
    requestAnimationFrame: (cb) => {
      const id = nextRafId++;
      rafQueue.set(id, cb);
      return id;
    },
    cancelAnimationFrame: (id) => {
      rafQueue.delete(id);
    },
    setTimeout: () => 99,
    clearTimeout: () => {},
    addEventListener: () => {},
  };
  const fakeDocument = {
    body: { dataset: {} },
    visibilityState: "visible",
    querySelector: () => null,
    querySelectorAll: (selector) => (selector === "[data-global-balance]" ? [balEl] : []),
    addEventListener: () => {},
  };
  fakeWindow.window = fakeWindow;
  fakeWindow.document = fakeDocument;
  vm.runInNewContext(shellSource, {
    window: fakeWindow,
    document: fakeDocument,
    navigator: { language: "en-US" },
    WeakMap,
    Set,
    Map,
    Number,
    String,
    Boolean,
    Math,
    Date,
    Object,
    Array,
    console,
  });

  const shell = fakeWindow.LuckyLoungeShell;
  shell.setCurrency("credits");

  // Guest stays hidden ("—") and does not animate
  shell.setAuthState({ authenticated: false, scopeKey: "guest", balance: null });
  assert.equal(balEl.textContent, "—");
  assert.equal(balEl.classList.contains("ll-bankroll-pulse"), false);

  // Initial authenticated hydration snaps without counting up from 0
  shell.setAuthState({ authenticated: true, scopeKey: "user-1", displayName: "Alex", balance: 1000 });
  assert.equal(balEl.textContent, "1,000 credits");
  assert.equal(rafQueue.size, 0);
  assert.equal(balEl.classList.contains("ll-bankroll-pulse"), false);

  // Credit increase animates smoothly with gold pulse
  shell.setBalance(1500);
  assert.equal(balEl.classList.contains("ll-bankroll-pulse"), true);
  assert.equal(cardEl.classList.contains("ll-bankroll-card-pulse"), true);
  assert.ok(rafQueue.size > 0);

  // Mid-animation step should render an intermediate value between 1,000 and 1,500
  nowMs += 260;
  const firstFrame = [...rafQueue.entries()][0];
  rafQueue.delete(firstFrame[0]);
  firstFrame[1](nowMs);
  assert.notEqual(balEl.textContent, "1,000 credits");
  assert.notEqual(balEl.textContent, "1,500 credits");

  // Completion settles at exact final balance
  nowMs += 1500;
  const finalFrame = [...rafQueue.entries()][0];
  rafQueue.delete(finalFrame[0]);
  finalFrame[1](nowMs);
  assert.equal(balEl.textContent, "1,500 credits");

  // Wager deduction snaps immediately with no pulse or count-up RAF
  shell.setBalance(1400);
  assert.equal(balEl.textContent, "1,400 credits");
  assert.equal(rafQueue.size, 0);
  assert.equal(balEl.classList.contains("ll-bankroll-pulse"), false);

  // Switching to another user snaps cleanly without animating across users
  shell.setAuthState({ authenticated: true, scopeKey: "user-2", displayName: "Bea", balance: 2500 });
  assert.equal(balEl.textContent, "2,500 credits");
  assert.equal(rafQueue.size, 0);
  assert.equal(balEl.classList.contains("ll-bankroll-pulse"), false);
});

test("Slots Club and Table Room fullscreen modes center stages within 100dvh and expose accessible toggles", async () => {
  const [clubCss, roomHtml, roomCss, roomJs] = await Promise.all([
    fetch(`${baseUrl}/slots-club.css`).then((r) => r.text()),
    fetch(`${baseUrl}/table-room`).then((r) => r.text()),
    fetch(`${baseUrl}/client/styles.css`).then((r) => r.text()),
    fetch(`${baseUrl}/client/app.js`).then((r) => r.text()),
  ]);

  assert.match(clubCss, /body\.club-fullscreen\s+\.club-cabinet\s*\{[^}]*width:\s*min\(1240px,\s*100%\);[^}]*margin:\s*auto;/);
  assert.match(clubCss, /body\.club-fullscreen\s+\.club-reel-grid\s*\{[^}]*align-content:\s*center;/);

  const actionsBarIdx = roomHtml.indexOf('class="room-enhancements-actions"');
  const fsBtnIdx = roomHtml.indexOf('id="game-fullscreen"');
  const drawerIdx = roomHtml.indexOf('id="room-drawer-panel"');
  assert.ok(actionsBarIdx !== -1 && fsBtnIdx > actionsBarIdx && fsBtnIdx < drawerIdx);

  assert.match(roomCss, /body\.game-fullscreen\s+\.route-topbar\s*\{\s*display:\s*none;/);
  assert.match(roomCss, /body\.game-fullscreen\s+\.game-card\s*\{[^}]*position:\s*fixed;[^}]*justify-content:\s*center;[^}]*align-items:\s*center;/);
  assert.match(roomCss, /body\.game-fullscreen\s+\.table-stage-view,\s*body\.game-fullscreen\s+\.table-gallery-view\s*\{[^}]*margin:\s*auto;/);

  assert.match(roomJs, /toggleTableFullscreen/);
  assert.match(roomJs, /setTableFullscreenActive/);
});

test("Table Menu keeps board menu visible in normal stage, supports 1-8 switching and paused states, and enforces CSS guest auth restrictions", async () => {
  const [navCss, roomHtml, roomCss, roomJs] = await Promise.all([
    fetch(`${baseUrl}/shared-nav.css`).then((r) => r.text()),
    fetch(`${baseUrl}/table-room`).then((r) => r.text()),
    fetch(`${baseUrl}/client/styles.css`).then((r) => r.text()),
    fetch(`${baseUrl}/client/app.js`).then((r) => r.text()),
  ]);

  assert.match(navCss, /body:not\(\[data-auth-state="authenticated"\]\)\s+\[data-auth-only\]/);
  assert.match(navCss, /body\[data-auth-state="guest"\]\s+\[data-auth-only\]/);
  assert.match(navCss, /body:not\(\[data-auth-state="authenticated"\]\)\s+\[data-nav-wallet\]/);
  assert.match(navCss, /\.guest-auth-notice/);

  assert.match(roomCss, /body\.game-room:not\(\[data-auth-state="authenticated"\]\)\s+\.balance-box/);
  assert.match(roomCss, /body\.game-room\[data-auth-state="guest"\]\s+\.balance-box/);
  assert.match(roomCss, /\.game-tab-hotkey/);
  assert.match(roomCss, /\.game-tab\.is-paused/);

  const balBoxStart = roomHtml.indexOf('class="balance-box" data-auth-only hidden');
  const balBoxEnd = roomHtml.indexOf("</section>", balBoxStart);
  const guestBarIdx = roomHtml.indexOf('class="stage-guest-bar" data-guest-only hidden');
  const guestRefillIdx = roomHtml.indexOf('id="guest-refill-btn"');
  assert.ok(balBoxStart !== -1 && guestBarIdx > balBoxEnd && guestRefillIdx > guestBarIdx);
  assert.match(roomHtml, /class="guest-auth-notice" data-guest-only hidden/);
  assert.match(roomHtml, /data-game="blackjack"/);
  assert.match(roomHtml, /class="game-tab-hotkey"/);

  assert.doesNotMatch(roomJs, /enterTableGame[\s\S]{0,650}enterImmersiveGame\(\)/);
  assert.match(roomJs, /disabledLobbyGames\.has\(tabMode\)/);
  assert.match(roomJs, /disabledLobbyGames\.has\(mode\)/);
  assert.match(roomJs, /\^\[1-8\]\$/);
});

test("Bluish neon theme, English default, auth-gating, SVG cabinet fallback, disclaimers, and Railway config contracts hold", async () => {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const railway = JSON.parse(fs.readFileSync(path.join(process.cwd(), "railway.json"), "utf8"));
  const pkg = JSON.parse(fs.readFileSync(path.join(process.cwd(), "package.json"), "utf8"));

  assert.equal(railway.deploy.numReplicas, 1);
  assert.equal(railway.deploy.overlapSeconds, 0);
  assert.equal(railway.deploy.startCommand, "npm run start");
  assert.equal(railway.deploy.healthcheckPath, "/api/health");
  assert.equal(pkg.engines.node, ">=22");

  const [
    healthRes,
    lobbyHtml,
    clubHtml,
    roomHtml,
    loginHtml,
    i18nJs,
    clubJs,
    stylesCss,
    roomCss,
  ] = await Promise.all([
    fetch(`${baseUrl}/api/health`),
    fetch(`${baseUrl}/`).then((r) => r.text()),
    fetch(`${baseUrl}/slots-club`).then((r) => r.text()),
    fetch(`${baseUrl}/table-room`).then((r) => r.text()),
    fetch(`${baseUrl}/login`).then((r) => r.text()),
    fetch(`${baseUrl}/i18n.js`).then((r) => r.text()),
    fetch(`${baseUrl}/slots-club.js`).then((r) => r.text()),
    fetch(`${baseUrl}/styles.css`).then((r) => r.text()),
    fetch(`${baseUrl}/client/styles.css`).then((r) => r.text()),
  ]);

  assert.equal(healthRes.status, 200);
  const healthJson = await healthRes.json();
  assert.ok(healthJson.status === "ok" || healthJson.status === "degraded");

  assert.match(lobbyHtml, /class="route-balance-readout club-balance-box" aria-live="polite" data-auth-only hidden/);
  assert.match(clubHtml, /class="route-balance-readout club-balance-box" data-auth-only hidden/);
  assert.match(clubHtml, /Virtual credits only · Demo play with no real-money risk\./);
  assert.match(roomHtml, /Virtual credits only · Demo play with no real-money risk\./);
  assert.match(loginHtml, /href="\/wallet" data-auth-only hidden/);
  assert.match(lobbyHtml, /auth-loading/);
  assert.match(clubHtml, /auth-loading/);
  assert.match(roomHtml, /auth-loading/);

  assert.doesNotMatch(clubJs, /seedCachedBalance/);
  assert.match(clubJs, /buildCabinetFallbackSvg/);
  const preloadMatches = clubJs.match(/function preloadSlotAssets\s*\(/g) ?? [];
  assert.equal(preloadMatches.length, 1);

  assert.match(stylesCss, /prefers-reduced-motion:\s*reduce/);
  assert.match(stylesCss, /prefers-contrast:\s*more/);
  assert.match(roomCss, /prefers-reduced-motion:\s*reduce/);
  assert.match(roomCss, /prefers-contrast:\s*more/);

  // English default even when browser navigator reports Spanish
  const i18nWin = {
    localStorage: { getItem: () => null, setItem: () => {} },
    navigator: { language: "es-MX" },
  };
  vm.runInNewContext(i18nJs, { window: i18nWin });
  assert.equal(i18nWin.BajaI18n.getStoredLang(), "en");
});

test("Guest HTTP /api/play succeeds cleanly across slots and table games without unexpected 400 errors", async () => {
  const initRes = await fetch(`${baseUrl}/api/state`);
  assert.equal(initRes.status, 200);
  const setCookie = initRes.headers.get("set-cookie");
  const cookie = setCookie ? setCookie.split(";")[0] : "";
  assert.ok(cookie);

  const plays = [
    { game: "cosmic-slots", bet: 1 },
    { game: "neon-royale", bet: 1 },
    { game: "jungle-slots", bet: 1 },
    { game: "norse-slots", bet: 1 },
    { game: "tenochtitlan-sun-stone", bet: 1 },
    { game: "baccarat", bet: 5, choice: "player" },
    { game: "roulette", bet: 5, choice: 0 },
    { game: "craps", bet: 5, choice: "pass" },
    { game: "threecard", bet: 5, choice: "ante" },
    { game: "dice", bet: 5, choice: 3 },
    { game: "coin", bet: 5, choice: "heads" },
  ];

  for (const payload of plays) {
    const res = await fetch(`${baseUrl}/api/play`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({
        ...payload,
        requestId: `guest-${payload.game}-${Date.now()}`,
      }),
    });
    assert.equal(res.status, 200, `Expected 200 for guest ${payload.game}`);
    const body = await res.json();
    assert.equal(typeof body.balance, "number");
  }
});

test("Lounge Vault 777 serves VIP Host artwork, Dark Neon Lounge styling, redirect, and 5x4 API play", async () => {
  const [
    clubHtml,
    indexHtml,
    themesCss,
    clubCss,
    particlesJs,
    sfxJs,
    clubJs,
    cabinetAssetRes,
    hostAssetRes,
    redirectRes,
    stateRes,
  ] = await Promise.all([
    fetch(`${baseUrl}/slots-club`).then((r) => r.text()),
    fetch(`${baseUrl}/`).then((r) => r.text()),
    fetch(`${baseUrl}/slots-themes.css`).then((r) => r.text()),
    fetch(`${baseUrl}/slots-club.css`).then((r) => r.text()),
    fetch(`${baseUrl}/slots-particles.js`).then((r) => r.text()),
    fetch(`${baseUrl}/slots-sfx.js`).then((r) => r.text()),
    fetch(`${baseUrl}/slots-club.js`).then((r) => r.text()),
    fetch(`${baseUrl}/assets/aistudio/Gemini_Generated_Image_itgjwkitgjwkitgj_9ac59fe8.jpeg`),
    fetch(`${baseUrl}/assets/aistudio/f475adcd-7494-443f-9048-59da0e39622c_69392d8f.webp`),
    fetch(`${baseUrl}/table-room?game=lounge-vault-777`, { redirect: "manual" }),
    fetch(`${baseUrl}/api/slots/progress`),
  ]);

  assert.equal(cabinetAssetRes.status, 200);
  assert.equal(hostAssetRes.status, 200);
  assert.equal(redirectRes.status, 302);
  assert.equal(redirectRes.headers.get("location"), "/slots-club?machine=loungevault");

  assert.match(clubHtml, /data-gallery-machine="loungevault"/);
  assert.match(clubHtml, /id="lounge-vault-vip-strip"/);
  assert.match(clubHtml, /id="lounge-vault-win-banner"/);
  assert.match(clubHtml, /id="lv-jackpot-strip"/);
  assert.match(clubHtml, /id="lv-side-panel"/);
  assert.match(clubHtml, /id="variance-maxbet-btn"/);
  assert.match(clubHtml, /id="variance-turbo-btn"/);
  assert.match(clubHtml, /Royal Cocktail Spins/);
  assert.match(clubHtml, /Midnight Wilds/);
  assert.match(clubHtml, /Gemini_Generated_Image_itgjwkitgjwkitgj_9ac59fe8\.jpeg/);
  assert.ok(!/f475adcd-7494-443f-9048-59da0e39622c_69392d8f\.webp/.test(clubHtml), "composite backdrop must not appear in Lounge Vault HTML");
  assert.match(clubHtml, /class="lv-symbol-badge"/);
  assert.match(clubHtml, /<svg viewBox="0 0 64 64"/);
  assert.match(clubHtml, /Gemini_Generated_Image_itgjwkitgjwkitgj_9ac59fe8\.jpeg/);

  assert.match(indexHtml, /Lounge Vault 777/);
  assert.match(indexHtml, /Fifteen Bespoke Slot Cabinets/);

  assert.match(themesCss, /\[data-realm="loungevault"\]/);
  assert.match(clubCss, /body\[data-realm="loungevault"\]/);
  assert.match(clubCss, /\.lounge-vault-vip-strip/);
  assert.match(clubCss, /\.lv-jackpot-strip/);
  assert.match(clubCss, /\.lv-side-panel/);
  assert.match(particlesJs, /loungevault:/);
  assert.match(sfxJs, /loungevault:/);
  assert.match(clubJs, /LOUNGE_VAULT_SYMBOLS/);
  assert.match(clubJs, /LOUNGE_VAULT_SPRITES/);
  assert.match(clubJs, /lounge-vault-777/);

  const cookie = stateRes.headers.get("set-cookie").split(";")[0];
  const playRes = await fetch(`${baseUrl}/api/play`, {
    method: "POST",
    headers: {
      Cookie: cookie,
      Origin: baseUrl,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      game: "lounge-vault-777",
      bet: 1,
      requestId: `lounge-vault-${Date.now()}`,
    }),
  });
  assert.equal(playRes.status, 200);
  const payload = await playRes.json();
  assert.equal(payload.bet, 40);
  assert.equal(payload.result.machine, "lounge-vault-777");
  assert.equal(payload.result.paylineCount, 40);
  assert.equal(payload.result.reels.length, 5);
  for (const col of payload.result.reels) {
    assert.equal(col.length, 4);
    assert.equal(col.includes("CHERRY"), false);
  }
  assert.ok([1, 2, 3, 5, 10].includes(payload.result.hostMultiplier));
  assert.ok(["idle", "win", "bigwin", "jackpot"].includes(payload.result.vipHostState));
});

test("exposes direct game routes, /api/games catalog, and enhanced lounge/club card access", async () => {
  const catalogRes = await fetch(`${baseUrl}/api/games`);
  assert.equal(catalogRes.status, 200);
  const catalog = await catalogRes.json();
  assert.equal(catalog.routes.games, "/games");
  assert.equal(catalog.routes.tableRoom, "/table-room");
  assert.equal(catalog.routes.slotsClub, "/slots-club");
  assert.equal(catalog.tables.length, 8);
  assert.equal(catalog.slots.length, 15);
  for (const table of catalog.tables) {
    assert.equal(typeof table.enabled, "boolean");
    assert.match(table.route, /^\/table-room\?game=/);
    assert.match(table.directRoute, /^\/games\//);
  }
  for (const slot of catalog.slots) {
    assert.equal(typeof slot.enabled, "boolean");
    assert.match(slot.route, /^\/slots-club\?machine=/);
    assert.match(slot.directRoute, /^\/slots\//);
  }

  const gamesRes = await fetch(`${baseUrl}/games`);
  assert.equal(gamesRes.status, 200);
  const gamesHtml = await gamesRes.text();
  assert.match(gamesHtml, /id="game-grid"/);
  assert.match(gamesHtml, /class="slot-showcase-browser"/);
  assert.match(gamesHtml, /data-slot-filter="variance"/);
  assert.match(gamesHtml, /data-machine="loungevault"/);
  assert.match(gamesHtml, /data-machine="tenochtitlan"/);
  assert.equal((gamesHtml.match(/<article class="destination-card">/g) ?? []).length, 3);
  assert.match(gamesHtml, /href="\/table-room">Enter Table Room/);

  const expectedRedirects = [
    ["/games/blackjack", "/table-room?game=blackjack"],
    ["/table-room/roulette", "/table-room?game=roulette"],
    ["/tables/poker", "/table-room?game=poker"],
    ["/blackjack", "/table-room?game=blackjack"],
    ["/slots/loungevault", "/slots-club?machine=loungevault"],
    ["/slots/tenochtitlan", "/slots-club?machine=tenochtitlan"],
    ["/games/tenochtitlan-sun-stone", "/slots-club?machine=tenochtitlan"],
    ["/slots-club/roaring", "/slots-club?machine=roaring"],
    ["/arcade/neon", "/slots-club?machine=neon"],
    ["/games/lounge-vault-777", "/slots-club?machine=loungevault"],
    ["/lounge-vault-777", "/slots-club?machine=loungevault"],
    ["/games/blackjack?fullscreen=1", "/table-room?game=blackjack&fullscreen=1"],
    ["/slots/loungevault?fs=1", "/slots-club?machine=loungevault&fullscreen=1"],
  ];

  for (const [route, expectedLocation] of expectedRedirects) {
    const res = await fetch(`${baseUrl}${route}`, { redirect: "manual" });
    assert.equal(res.status, 302, `${route} should redirect`);
    assert.equal(res.headers.get("location"), expectedLocation);
  }

  const [clubHtml, welcomeHtml, appJs] = await Promise.all([
    fetch(`${baseUrl}/slots-club`).then((r) => r.text()),
    fetch(`${baseUrl}/welcome`).then((r) => r.text()),
    fetch(`${baseUrl}/app.js`).then((r) => r.text()),
  ]);

  assert.match(clubHtml, /href="\/table-room">Switch to Table Room/);
  assert.match(welcomeHtml, /15 Signature Cabinets/);
  assert.match(welcomeHtml, /href="\/slots-club">Try 15 Slots Cabinets/);
  assert.match(appJs, /function filterSlotShowcase\s*\(/);
  assert.match(appJs, /\.game-card, \.destination-card, \.slot-showcase-card/);
});
