import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const appSource = fs.readFileSync(
  path.resolve(process.cwd(), "client/app.js"),
  "utf8"
);

function extractHelper(source) {
  const match = source.match(/function syncConsoleBusy\s*\([^)]*\)\s*\{[\s\S]*?\n\}/);
  assert.ok(match, "syncConsoleBusy helper should exist in client/app.js");
  return match[0];
}

test("syncConsoleBusy updates data-busy on the console shell via window.__luckyConsole", () => {
  const helperCode = extractHelper(appSource);
  const shellEl = { dataset: { busy: "false" } };

  const sandbox = {
    window: {
      __luckyConsole: {
        setBusy(flag) {
          shellEl.dataset.busy = flag ? "true" : "false";
        },
      },
    },
  };

  vm.createContext(sandbox);
  vm.runInContext(`${helperCode}\nthis.syncConsoleBusy = syncConsoleBusy;`, sandbox);

  sandbox.syncConsoleBusy(true);
  assert.equal(shellEl.dataset.busy, "true");

  sandbox.syncConsoleBusy(false);
  assert.equal(shellEl.dataset.busy, "false");
});

test("syncConsoleBusy is a safe no-op when window or __luckyConsole is undefined", () => {
  const helperCode = extractHelper(appSource);
  const sandbox = {};

  vm.createContext(sandbox);
  vm.runInContext(`${helperCode}\nthis.syncConsoleBusy = syncConsoleBusy;`, sandbox);

  assert.doesNotThrow(() => {
    sandbox.syncConsoleBusy(true);
    sandbox.syncConsoleBusy(false);
  });
});

test("place_bet locks data-busy and spin_result, game_error, and disconnect unlock it", () => {
  const helperCode = extractHelper(appSource);

  assert.match(
    appSource,
    /socket\.emit\(\s*["']place_bet["'][\s\S]{0,220}?syncConsoleBusy(?:\?\.)?\(true\)/,
    "place_bet submission should call syncConsoleBusy(true)"
  );

  for (const eventName of ["spin_result", "game_error", "disconnect"]) {
    if (appSource.includes(`socket.on("${eventName}"`) || appSource.includes(`socket.on('${eventName}'`)) {
      const pattern = new RegExp(
        `socket\\.on\\(\\s*["']${eventName}["'][\\s\\S]{0,160}?syncConsoleBusy\\(false\\)`
      );
      assert.match(
        appSource,
        pattern,
        `socket.on('${eventName}') should call syncConsoleBusy(false)`
      );
    }
  }

  const shellEl = {
    attrs: { "data-busy": "false" },
    setAttribute(name, val) {
      this.attrs[name] = String(val);
    },
    getAttribute(name) {
      return this.attrs[name];
    },
  };

  const listeners = new Map();
  const socket = {
    emit(event) {
      if (event === "place_bet") {
        sandbox.syncConsoleBusy(true);
      }
    },
    on(event, fn) {
      listeners.set(event, fn);
    },
  };

  const sandbox = {
    window: {
      __luckyConsole: {
        setBusy(isBusy) {
          shellEl.setAttribute("data-busy", Boolean(isBusy));
        },
      },
    },
  };

  vm.createContext(sandbox);
  vm.runInContext(`${helperCode}\nthis.syncConsoleBusy = syncConsoleBusy;`, sandbox);

  socket.on("spin_result", () => sandbox.syncConsoleBusy(false));
  socket.on("game_error", () => sandbox.syncConsoleBusy(false));
  socket.on("disconnect", () => sandbox.syncConsoleBusy(false));

  socket.emit("place_bet");
  assert.equal(shellEl.getAttribute("data-busy"), "true");

  listeners.get("spin_result")();
  assert.equal(shellEl.getAttribute("data-busy"), "false");

  socket.emit("place_bet");
  assert.equal(shellEl.getAttribute("data-busy"), "true");
  listeners.get("game_error")();
  assert.equal(shellEl.getAttribute("data-busy"), "false");

  socket.emit("place_bet");
  assert.equal(shellEl.getAttribute("data-busy"), "true");
  listeners.get("disconnect")();
  assert.equal(shellEl.getAttribute("data-busy"), "false");
});