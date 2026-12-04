import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const orchestratorSource = fs.readFileSync(
  path.resolve(process.cwd(), "client/console-orchestrator.js"),
  "utf8"
);

function createMockElement(tagName = "BODY", attrs = {}) {
  const attributes = { ...attrs };
  const dataset = {};
  for (const [k, v] of Object.entries(attributes)) {
    if (k.startsWith("data-")) {
      const camel = k.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      dataset[camel] = String(v);
    }
  }
  return {
    tagName: tagName.toUpperCase(),
    disabled: false,
    dataset,
    setAttribute(name, value) {
      attributes[name] = String(value);
      if (name.startsWith("data-")) {
        const camel = name.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        dataset[camel] = String(value);
      }
    },
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(attributes, name) ? attributes[name] : null;
    },
  };
}

function createConsoleHarness() {
  const windowListeners = new Map();
  const shellEl = createMockElement("DIV", { "data-busy": "false" });
  const lockableBtn = createMockElement("BUTTON");
  const historyCalls = [];

  const locationObj = {
    href: "http://localhost:3000/?game=slots",
    origin: "http://localhost:3000",
    pathname: "/",
    search: "?game=slots",
    hash: "",
  };

  const windowObj = {
    location: locationObj,
    history: {
      replaceState(state, title, url) {
        historyCalls.push({ state, title, url: String(url) });
        const resolved = new URL(String(url), locationObj.origin);
        locationObj.href = resolved.href;
        locationObj.pathname = resolved.pathname;
        locationObj.search = resolved.search;
        locationObj.hash = resolved.hash;
      },
    },
    addEventListener(type, fn) {
      if (!windowListeners.has(type)) windowListeners.set(type, []);
      windowListeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      const list = windowListeners.get(type) || [];
      windowListeners.set(type, list.filter((h) => h !== fn));
    },
  };

  const documentObj = {
    body: createMockElement("BODY"),
    activeElement: null,
    querySelector(sel) {
      if (sel === ".console-chassis") return shellEl;
      return null;
    },
    querySelectorAll(sel) {
      if (sel === "[data-lock-on-spin='true']") return [lockableBtn];
      return [];
    },
  };

  const sandbox = {
    window: windowObj,
    document: documentObj,
    URL,
    URLSearchParams,
    console,
    setTimeout,
    clearTimeout,
  };

  vm.createContext(sandbox);
  vm.runInContext(orchestratorSource, sandbox);

  const { ConsoleOrchestrator } = sandbox.window.LuckyConsole;
  assert.ok(ConsoleOrchestrator, "ConsoleOrchestrator should be exported on window.LuckyConsole");

  const events = {
    primaryCalls: [],
    betDeltas: [],
    switchedGames: [],
  };

  const orchestrator = new ConsoleOrchestrator({
    onPrimaryAction: (activeGame) => {
      events.primaryCalls.push(activeGame);
    },
    onAdjustBet: (delta) => {
      events.betDeltas.push(delta);
    },
    onSwitchGame: async (spec) => {
      events.switchedGames.push(spec.id);
      return true;
    },
  });

  function dispatchKey(key, opts = {}) {
    if (Object.prototype.hasOwnProperty.call(opts, "activeElement")) {
      documentObj.activeElement = opts.activeElement;
    }
    const code =
      opts.code ??
      (key === " " ? "Space" : /^[1-9]$/.test(key) ? `Digit${key}` : key);
    let defaultPrevented = false;
    const event = {
      key,
      code,
      repeat: Boolean(opts.repeat),
      preventDefault() {
        defaultPrevented = true;
      },
    };

    const handlers = windowListeners.get("keydown") ?? [];
    assert.ok(handlers.length > 0, "keydown listener should be registered on window");
    for (const handler of handlers) {
      handler(event);
    }
    return defaultPrevented;
  }

  return { orchestrator, shellEl, lockableBtn, documentObj, events, historyCalls, dispatchKey };
}

test("ConsoleOrchestrator triggers primary action on Space and adjusts bet on +/- and brackets", () => {
  const { events, dispatchKey } = createConsoleHarness();

  const spacePrevented = dispatchKey(" ", { code: "Space" });
  assert.equal(spacePrevented, true);
  assert.deepEqual(events.primaryCalls, ["slots"]);

  dispatchKey("+");
  dispatchKey("=");
  dispatchKey("]");
  dispatchKey("-");
  dispatchKey("[");
  assert.deepEqual(events.betDeltas, [1, 1, 1, -1, -1]);
});

test("ConsoleOrchestrator switches games via number hotkeys 1-9 and updates URL", async () => {
  const { orchestrator, events, historyCalls, dispatchKey } = createConsoleHarness();

  dispatchKey("3");
  await new Promise((r) => setTimeout(r, 10));
  assert.deepEqual(events.switchedGames, ["blackjack"]);
  assert.equal(orchestrator.activeGame, "blackjack");
  assert.equal(historyCalls.length, 1);
  assert.ok(historyCalls[0].url.includes("game=blackjack"));
});

test("ConsoleOrchestrator suppresses hotkeys while busy or when typing in inputs", () => {
  const { orchestrator, shellEl, lockableBtn, documentObj, events, dispatchKey } = createConsoleHarness();

  // Focus in INPUT, TEXTAREA, or SELECT suppresses hotkeys
  dispatchKey(" ", { code: "Space", activeElement: createMockElement("INPUT") });
  dispatchKey("+", { activeElement: createMockElement("TEXTAREA") });
  dispatchKey("-", { activeElement: createMockElement("SELECT") });
  assert.deepEqual(events.primaryCalls, []);
  assert.deepEqual(events.betDeltas, []);

  // Return focus to BODY and engage busy lock
  documentObj.activeElement = documentObj.body;
  orchestrator.setBusy(true);
  assert.equal(shellEl.dataset.busy, "true");
  assert.equal(lockableBtn.disabled, true);

  dispatchKey(" ", { code: "Space" });
  dispatchKey("+");
  dispatchKey("2");
  assert.deepEqual(events.primaryCalls, []);
  assert.deepEqual(events.betDeltas, []);
  assert.deepEqual(events.switchedGames, []);

  // Unlocking restores hotkeys
  orchestrator.setBusy(false);
  assert.equal(shellEl.dataset.busy, "false");
  assert.equal(lockableBtn.disabled, false);

  dispatchKey(" ", { code: "Space" });
  assert.deepEqual(events.primaryCalls, ["slots"]);
});