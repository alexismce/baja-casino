import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const source = await readFile(new URL("../client/fx-controller.js", import.meta.url), "utf8");

function setup({ reduced = false, scale = 1 } = {}) {
  const canvas = {
    id: "",
    className: "",
    dataset: {},
    style: {},
    classList: {
      values: new Set(),
      add(...names) { names.forEach((name) => this.values.add(name)); },
      remove(...names) { names.forEach((name) => this.values.delete(name)); },
    },
    setAttribute() {},
    getContext: () => ({
      setTransform() {},
      clearRect() {},
      save() {},
      restore() {},
      beginPath() {},
      arc() {},
      fill() {},
      stroke() {},
      lineTo() {},
      moveTo() {},
    }),
  };
  const frames = [];
  const listeners = new Map();
  const window = {
    innerWidth: 1280,
    innerHeight: 720,
    devicePixelRatio: 2,
    addEventListener: (name, handler) => listeners.set(name, handler),
    LuckyTakeoverFX: undefined,
  };
  vm.runInNewContext(source, {
    window,
    document: { createElement: () => canvas, body: { appendChild() {} } },
    performance: { now: () => 0 },
    requestAnimationFrame: (callback) => { frames.push(callback); return frames.length; },
    cancelAnimationFrame() {},
  });
  const controller = window.LuckyTakeoverFX.create({
    getEffectScale: () => scale,
    isSoundEnabled: () => false,
    getAudioGraph: () => null,
    isReducedMotion: () => reduced,
  });
  return { controller, canvas, frames, listeners };
}

test("takeover activates for full-screen presets and cleans up on stop", () => {
  const { controller, canvas, frames } = setup();
  assert.equal(controller.triggerTakeover({ preset: "bonus", seed: 7 }), true);
  assert.equal(controller.isActive(), true);
  assert.ok(canvas.classList.values.has("active"));
  assert.equal(frames.length, 1);
  frames[0](100);
  controller.stop();
  assert.equal(controller.isActive(), false);
  assert.ok(!canvas.classList.values.has("active"));
});

test("reduced motion and zero intensity suppress takeovers", () => {
  const reduced = setup({ reduced: true });
  assert.equal(reduced.controller.triggerTakeover({ preset: "bonus" }), false);
  const quiet = setup({ scale: 0 });
  assert.equal(quiet.controller.triggerTakeover({ preset: "win" }), false);
});

test("Escape cancels an active takeover", () => {
  const player = setup();
  player.controller.triggerTakeover({ preset: "win" });
  player.listeners.get("keydown")({ key: "Escape" });
  assert.equal(player.controller.isActive(), false);
});

test("pointermove listener is not registered so cursor motion never cuts off celebrations", () => {
  const player = setup();
  player.controller.triggerTakeover({ preset: "bonus", seed: 9 });
  assert.equal(player.listeners.has("pointermove"), false);
  assert.equal(player.controller.isActive(), true);
  player.controller.stop();
});

test("bonus takeover avoids expensive shadowBlur and caps full-screen DPR at 1.25", () => {
  let shadowBlurSet = 0;
  let lastCtx;
  const canvas = {
    id: "",
    className: "",
    dataset: {},
    style: {},
    width: 0,
    height: 0,
    classList: {
      values: new Set(),
      add(...names) { names.forEach((name) => this.values.add(name)); },
      remove(...names) { names.forEach((name) => this.values.delete(name)); },
    },
    setAttribute() {},
    getContext() {
      const ctx = {
        setTransform() {},
        clearRect() {},
        save() {},
        restore() {},
        beginPath() {},
        arc() {},
        fill() {},
        stroke() {},
        lineTo() {},
        moveTo() {},
        set shadowBlur(v) {
          if (v > 0) shadowBlurSet += 1;
        },
        get shadowBlur() {
          return 0;
        },
      };
      lastCtx = ctx;
      return ctx;
    },
  };
  const frames = [];
  const win = {
    innerWidth: 1920,
    innerHeight: 1080,
    devicePixelRatio: 3,
    addEventListener() {},
    LuckyTakeoverFX: undefined,
  };
  vm.runInNewContext(source, {
    window: win,
    document: { hidden: false, createElement: () => canvas, body: { appendChild() {} } },
    performance: { now: () => 0 },
    requestAnimationFrame: (cb) => { frames.push(cb); return frames.length; },
    cancelAnimationFrame() {},
  });
  const controller = win.LuckyTakeoverFX.create({
    getEffectScale: () => 1,
    isSoundEnabled: () => false,
    getAudioGraph: () => null,
    isReducedMotion: () => false,
  });
  assert.equal(canvas.width, Math.floor(1920 * 1.25));
  assert.equal(canvas.height, Math.floor(1080 * 1.25));
  controller.triggerTakeover({ preset: "bonus", seed: 11 });
  for (let i = 0; i < 6 && i < frames.length; i += 1) {
    frames[i](100 + i * 220);
  }
  assert.ok(lastCtx);
  assert.equal(shadowBlurSet, 0, "must not apply expensive per-particle shadowBlur");
  controller.stop();
});
