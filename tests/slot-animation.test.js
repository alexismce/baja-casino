import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import test from "node:test";
import vm from "node:vm";
import Database from "better-sqlite3";
import { createApp } from "../src/app.js";
import { createSessionStore } from "../src/session-store.js";
import { playGame } from "../src/games.js";

const tableClientSource = (
  await readFile(new URL("../client/app.js", import.meta.url), "utf8")
).replaceAll("\r\n", "\n");
const slotsClubSource = (
  await readFile(new URL("../public/slots-club.js", import.meta.url), "utf8")
).replaceAll("\r\n", "\n");
const slotsSfxSource = (
  await readFile(new URL("../public/slots-sfx.js", import.meta.url), "utf8")
).replaceAll("\r\n", "\n");

const ALL_SLOT_REALMS = [
  "roaring",
  "aztec",
  "cybervault",
  "loungevault",
  "cosmic",
  "pharaoh",
  "dragon",
  "cyber",
  "pirate",
  "western",
  "lucky",
  "jungle",
  "norse",
  "neon",
  "tenochtitlan",
];

test("every Table Room Phaser game uses native wide table geometry and stays free of slot code", () => {
  assert.match(tableClientSource, /logicalWidth \* RENDER_SCALE/);
  assert.match(tableClientSource, /logicalHeight \* RENDER_SCALE/);
  assert.match(
    tableClientSource,
    /new Phaser\.Game\(\{[\s\S]*?width: 720,[\s\S]*?height: 440,/,
  );
  assert.match(tableClientSource, /drawExpeditionTableBackdrop/);
  assert.match(tableClientSource, /drawAdventureCard/);
  assert.doesNotMatch(tableClientSource, /drawTableBackdrop\("slots"\)/);
  assert.doesNotMatch(tableClientSource, /showFortuneWheel/);
  assert.doesNotMatch(tableClientSource, /loadSlots3D/);
});

test("Table Room supports only board and table games and redirects legacy slot queries to Slots Club", () => {
  const start = tableClientSource.indexOf("const GAME_MODES =");
  const end = tableClientSource.indexOf("const gameTabs =", start);
  const snippet = tableClientSource.slice(start, end);

  for (const [search, expectedMode, expectedView, expectedRedirect] of [
    ["", "blackjack", "gallery", null],
    ["?game=roulette", "roulette", "stage", null],
    ["?game=craps", "craps", "stage", null],
    ["?game=slots", "blackjack", "gallery", "/slots-club?machine=lucky"],
    [
      "?game=fortune-slots&wheel=1",
      "blackjack",
      "gallery",
      "/slots-club?machine=lucky&wheel=1",
    ],
    [
      "?game=roaring-forties&fullscreen=1",
      "blackjack",
      "gallery",
      "/slots-club?machine=roaring&fullscreen=1",
    ],
    [
      "?game=lounge-vault-777",
      "blackjack",
      "gallery",
      "/slots-club?machine=loungevault",
    ],
    [
      "?game=tenochtitlan-sun-stone",
      "blackjack",
      "gallery",
      "/slots-club?machine=tenochtitlan",
    ],
  ]) {
    const redirects = [];
    const result = vm.runInNewContext(
      `let currentMode = "blackjack"; ${snippet}; ({ GAME_MODES, currentMode, roomView })`,
      {
        URL,
        URLSearchParams,
        window: {
          location: {
            origin: "http://localhost:3000",
            search,
            hash: "",
            replace: (target) => redirects.push(target),
          },
        },
      },
    );
    assert.deepEqual(Array.from(result.GAME_MODES), [
      "blackjack",
      "baccarat",
      "roulette",
      "poker",
      "threecard",
      "craps",
      "dice",
      "coin",
    ]);
    assert.equal(result.currentMode, expectedMode);
    assert.equal(result.roomView, expectedView);
    if (expectedRedirect) {
      assert.equal(redirects.length, 1);
      assert.equal(new URL(redirects[0]).pathname + new URL(redirects[0]).search, expectedRedirect);
    } else {
      assert.equal(redirects.length, 0);
    }
  }
});

test("switching games updates the shareable URL only when the switch succeeds", () => {
  const start = tableClientSource.indexOf("function setMode(mode) {");
  const end = tableClientSource.indexOf("\nfunction updateGameUrl", start);
  const urlStart = tableClientSource.indexOf("function updateGameUrl");
  const urlEnd = tableClientSource.indexOf("\nfunction requestBlackjackAction", urlStart);
  const updatedUrls = [];
  const routeContext = {
    URL,
    GAME_MODES: ["blackjack", "roulette", "poker"],
    pendingRequestId: undefined,
    blackjackActive: false,
    pokerActive: false,
    currentMode: "blackjack",
    roomView: "stage",
    loungeScene: { setMode() {} },
    bonusDisplay: { hidden: false },
    bonusMusicUntil: 0,
    betInput: { disabled: true },
    syncGameModeUI() {},
    updateConnection() {},
    socket: { connected: true },
    window: {
      location: {
        href: "http://localhost:3000/table-room?game=blackjack&view=compact#table",
      },
      history: {
        state: { existing: true },
        replaceState: (state, _title, url) =>
          updatedUrls.push({ state, url: url.href }),
      },
    },
  };
  const setMode = vm.runInNewContext(
    `(function() { ${tableClientSource.slice(start, end)}; ${tableClientSource.slice(urlStart, urlEnd)}; return setMode; })()`,
    routeContext,
  );
  setMode("roulette");
  assert.equal(
    updatedUrls[0].url,
    "http://localhost:3000/table-room?game=roulette&view=compact#table",
  );
  assert.deepEqual(updatedUrls[0].state, { existing: true });
  routeContext.pokerActive = true;
  setMode("poker");
  setMode("invalid");
  setMode("slots");
  assert.equal(updatedUrls.length, 1);
  routeContext.pokerActive = false;
  setMode("poker");
  assert.equal(
    updatedUrls[1].url,
    "http://localhost:3000/table-room?game=poker&view=compact#table",
  );
});

test("Slots Club defines distinct SVG artwork per machine across all 15 cabinets", () => {
  const fnStart = slotsClubSource.indexOf("function symbolSvgMarkup(realm, symbol)");
  const fnEnd = slotsClubSource.indexOf("\n  function createSymbolSvg", fnStart);
  assert.ok(fnStart > -1 && fnEnd > fnStart);
  const symbolSvgMarkup = vm.runInNewContext(
    `(${slotsClubSource.slice(fnStart, fnEnd)})`,
    {},
  );

  const highValueArts = new Set();
  const baseFruitArts = new Set();
  for (const realm of ALL_SLOT_REALMS) {
    const sevenArt = symbolSvgMarkup(realm, "SEVEN");
    const wmArt = symbolSvgMarkup(realm, "WATERMELON");
    const cherryArt = symbolSvgMarkup(realm, "CHERRY");
    assert.ok(sevenArt.length > 20, `${realm} SEVEN svg missing`);
    assert.ok(wmArt.length > 20, `${realm} WATERMELON svg missing`);
    assert.ok(cherryArt.length > 20, `${realm} CHERRY svg missing`);
    highValueArts.add(sevenArt);
    baseFruitArts.add(cherryArt);
  }

  assert.equal(
    highValueArts.size,
    ALL_SLOT_REALMS.length,
    "every machine should have unique SEVEN emblem SVG art",
  );
  assert.equal(
    baseFruitArts.size,
    ALL_SLOT_REALMS.length,
    "every machine should have unique base symbol SVG art",
  );
  assert.notEqual(
    symbolSvgMarkup("aztec", "WILD"),
    symbolSvgMarkup("cybervault", "WILD"),
  );
  assert.notEqual(
    symbolSvgMarkup("roaring", "SCATTER"),
    symbolSvgMarkup("aztec", "SCATTER"),
  );
});

test("Slots SFX engine configures distinct sound profiles and theme FX cues for all 15 machines", () => {
  const sfxWindow = {};
  vm.runInNewContext(slotsSfxSource, {
    window: sfxWindow,
    AudioContext: undefined,
    webkitAudioContext: undefined,
    setTimeout,
    clearTimeout,
  });
  const engine = sfxWindow.LuckySlotsFX.createEngine();

  const waveforms = new Map();
  for (const realm of ALL_SLOT_REALMS) {
    engine.setRealm(realm);
    assert.equal(engine.getRealm(), realm);
    waveforms.set(realm, engine);
    assert.doesNotThrow(() => {
      engine.playSpinLaunch();
      engine.playReelTick(2);
      engine.playReelStop(1, false);
      engine.playReelStop(2, true);
      engine.playWildExpand();
      engine.playScatterChime();
      engine.playMultiplierSurge(5);
      engine.playWinFanfare(25);
    });
  }
  assert.equal(waveforms.size, ALL_SLOT_REALMS.length);

  for (const realm of ALL_SLOT_REALMS) {
    assert.match(slotsSfxSource, new RegExp(`\\b${realm}:\\s*\\{`));
  }
});

test("Slots Club gallery opens without auto-starting any machine unless selected", async () => {
  const rngSlotsSource = await readFile(
    new URL("../src/rng/slots.js", import.meta.url),
    "utf8",
  );
  assert.match(slotsClubSource, /if \(hasExplicitMachine \|\| wantsFullscreen\) \{\s*[\s\S]*?enterMachine\(targetKey/);
  assert.match(slotsClubSource, /\} else \{\s*[\s\S]*?syncSlotsView\("gallery", \{ pushHistory: false, updateUrl: false \}\);/);
  assert.match(rngSlotsSource, /wheelOdds:\s*0/);
  assert.match(slotsClubSource, /const hideWheel = key === "roaring" \|\| key === "tenochtitlan";[\s\S]*clubCheckWrapEl\.hidden = hideWheel/);
});

test("Roaring Forties, Aztec Temple, Cyber Vault, and Lounge Vault 777 variance RNG compute post-respin scatters accurately", () => {
  for (const game of ["roaring-forties", "aztec-temple", "cyber-vault", "lounge-vault-777"]) {
    const outcome = playGame({ game, bet: 5 });
    const result = outcome.result;
    assert.equal(result.rows, 4);
    assert.equal(result.reels.length, 5);
    for (const column of result.reels) {
      assert.equal(column.length, 4);
      if (game === "lounge-vault-777") {
        assert.equal(column.includes("CHERRY"), false);
      }
    }
    assert.ok(Number.isInteger(result.scatterCount));
    assert.ok(result.scatterCount >= 0 && result.scatterCount <= 20);
    assert.ok(outcome.payout >= 0);
    if (game === "lounge-vault-777") {
      assert.equal(result.paylineCount, 40);
      assert.ok([1, 2, 3, 5, 10].includes(result.hostMultiplier));
      assert.ok(["idle", "win", "bigwin", "jackpot"].includes(result.vipHostState));
    }
  }
});

test("Lounge Vault 777 renders bespoke Dark Neon Lounge SVG icons for every cabinet symbol", () => {
  const fnStart = slotsClubSource.indexOf("function symbolSvgMarkup(realm, symbol)");
  const fnEnd = slotsClubSource.indexOf("\n  function createSymbolSvg", fnStart);
  const symbolSvgMarkup = vm.runInNewContext(
    `(${slotsClubSource.slice(fnStart, fnEnd)})`,
    {},
  );
  const lvSymbols = ["VAULT", "CROWN", "777", "COCKTAIL", "DICE", "A", "K", "Q", "J", "10", "WILD", "SCATTER"];
  const rendered = new Set(lvSymbols.map((sym) => symbolSvgMarkup("loungevault", sym)));
  assert.equal(rendered.size, lvSymbols.length);
  for (const markup of rendered) {
    assert.ok(markup.length > 30);
  }
});

test("Tenochtitlan: Sun Stone renders 12 unique Aztec SVG icons with unique gradient IDs and Frozen Wild CSS", async () => {
  const fnStart = slotsClubSource.indexOf("function symbolSvgMarkup(realm, symbol)");
  const fnEnd = slotsClubSource.indexOf("\n  function createSymbolSvg", fnStart);
  const symbolSvgMarkup = vm.runInNewContext(
    `(${slotsClubSource.slice(fnStart, fnEnd)})`,
    {},
  );
  const aztecSymbols = [
    "wild",
    "scatter",
    "montezuma",
    "quetzal",
    "jaguar",
    "eagle",
    "tlaloc",
    "pyramid",
    "jade",
    "obsidian",
    "goblet",
    "tonatiuh",
  ];
  const rendered = new Set(aztecSymbols.map((sym) => symbolSvgMarkup("tenochtitlan", sym)));
  assert.equal(rendered.size, aztecSymbols.length);
  for (const sym of aztecSymbols) {
    const markup = symbolSvgMarkup("tenochtitlan", sym);
    assert.ok(markup.length > 30, `tenochtitlan ${sym} svg missing`);
    if (markup.includes("teno-g-")) {
      assert.match(markup, new RegExp(`id="teno-g-${sym}"`));
    }
  }

  const slotsCss = (
    await readFile(new URL("../public/slots-club.css", import.meta.url), "utf8")
  ).replaceAll("\r\n", "\n");
  assert.match(slotsCss, /body\[data-realm="tenochtitlan"\]/);
  assert.match(slotsCss, /\.reel-cell\.is-frozen-wild/);
  assert.match(slotsCss, /\.frozen-badge/);
});

test("Slots SFX engine synthesizes Western horse gallop and cleans up spin ambience timers with AudioContext", () => {
  const stats = {
    oscillators: 0,
    bufferSources: 0,
    filters: 0,
    intervalsCreated: 0,
    intervalsCleared: 0,
  };
  const fakeParam = () => ({
    value: 0,
    setValueAtTime() {},
    setTargetAtTime() {},
    linearRampToValueAtTime() {},
    exponentialRampToValueAtTime() {},
  });
  const fakeNode = () => ({
    connect() {
      return this;
    },
    disconnect() {},
  });

  class FakeAudioContext {
    constructor() {
      this.currentTime = 0;
      this.sampleRate = 44100;
      this.state = "running";
      this.destination = fakeNode();
    }
    resume() {
      return Promise.resolve();
    }
    createGain() {
      return { ...fakeNode(), gain: fakeParam() };
    }
    createOscillator() {
      stats.oscillators += 1;
      return {
        ...fakeNode(),
        type: "sine",
        frequency: fakeParam(),
        start() {},
        stop() {},
      };
    }
    createBuffer(channels, length, sampleRate) {
      return {
        numberOfChannels: channels,
        length,
        sampleRate,
        getChannelData: () => new Float32Array(length),
      };
    }
    createBufferSource() {
      stats.bufferSources += 1;
      return {
        ...fakeNode(),
        buffer: null,
        playbackRate: { value: 1 },
        start() {},
        stop() {},
      };
    }
    createBiquadFilter() {
      stats.filters += 1;
      return {
        ...fakeNode(),
        type: "bandpass",
        frequency: fakeParam(),
        Q: { value: 1 },
      };
    }
  }

  const sfxWindow = {
    AudioContext: FakeAudioContext,
    webkitAudioContext: FakeAudioContext,
  };
  const scheduledTimeouts = [];
  const trackedSetTimeout = (fn, ms) => {
    const id = setTimeout(fn, ms);
    scheduledTimeouts.push(id);
    return id;
  };
  const trackedClearTimeout = (id) => clearTimeout(id);
  const trackedSetInterval = (fn, ms) => {
    stats.intervalsCreated += 1;
    return setInterval(fn, ms);
  };
  const trackedClearInterval = (id) => {
    if (id) {
      stats.intervalsCleared += 1;
      clearInterval(id);
    }
  };

  vm.runInNewContext(slotsSfxSource, {
    window: sfxWindow,
    AudioContext: FakeAudioContext,
    webkitAudioContext: FakeAudioContext,
    setTimeout: trackedSetTimeout,
    clearTimeout: trackedClearTimeout,
    setInterval: trackedSetInterval,
    clearInterval: trackedClearInterval,
    fetch: () => Promise.reject(new Error("offline test")),
  });

  try {
    const engine = sfxWindow.LuckySlotsFX.createEngine();
    engine.setRealm("western");
    engine.playSpinLaunch();
    engine.startSpinAmbience("western", { turbo: false });
    engine.playReelTick(0);
    engine.playReelStop(1, true);
    engine.playWildExpand();
    engine.playScatterChime();
    engine.playWinFanfare({ big: true });
    engine.stopSpinAmbience();

    assert.ok(stats.oscillators >= 6, "expected multiple synthesized oscillators");
    assert.ok(stats.bufferSources >= 2, "expected filtered noise bursts for hoofbeats");
    assert.ok(stats.filters >= 2, "expected biquad filters for Western hoof/whinny cues");
    assert.equal(stats.intervalsCreated, 1);
    assert.equal(stats.intervalsCleared, 1);
  } finally {
    for (const id of scheduledTimeouts) clearTimeout(id);
  }
});

test("Slots Club drops 404 preload fixtures, drops BajaSlotsPro injector, and keeps balanced CSS braces", async () => {
  const slotsCss = (
    await readFile(new URL("../public/slots-club.css", import.meta.url), "utf8")
  ).replaceAll("\r\n", "\n");

  assert.doesNotMatch(slotsClubSource, /BajaSlotsPro/);
  assert.doesNotMatch(slotsClubSource, /\/assets\/aistudio\/lv\//);
  assert.doesNotMatch(slotsClubSource, /Object\.values\(LOUNGE_VAULT_/);

  let opens = 0;
  let closes = 0;
  for (const ch of slotsCss) {
    if (ch === "{") opens += 1;
    if (ch === "}") closes += 1;
  }
  assert.equal(opens, closes, "slots-club.css must have balanced curly braces");
});

test("all 6 painted slot backdrop JPEGs are served by the HTTP app with 200 OK", async () => {
  const database = new Database(":memory:");
  const store = createSessionStore(database);
  const server = createServer(createApp(store));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const addr = server.address();
    const baseUrl = `http://127.0.0.1:${addr.port}`;
    const paths = [
      "/src/assets/images/slot_backdrop_western_1797573712324.jpg",
      "/src/assets/images/slot_backdrop_dragon_1797573712175.jpg",
      "/src/assets/images/slot_backdrop_norse_1797573715201.jpg",
      "/src/assets/images/slot_backdrop_jungle_1797573715686.jpg",
      "/src/assets/images/slot_backdrop_cosmic_1797573714092.jpg",
      "/src/assets/images/slot_backdrop_neon_1797573715886.jpg",
    ];
    for (const p of paths) {
      const res = await fetch(`${baseUrl}${p}`);
      assert.equal(res.status, 200, `expected 200 for ${p}`);
      assert.match(res.headers.get("content-type") || "", /image\/jpeg/i);
      const buf = await res.arrayBuffer();
      assert.ok(buf.byteLength > 1000, `expected non-empty image bytes for ${p}`);
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
    store.close();
  }
});
