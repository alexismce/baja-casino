import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const CLUB_JS = readFileSync(join(process.cwd(), "public/slots-club.js"), "utf8");

function spriteBody() {
  const m = CLUB_JS.match(/const LOUNGE_VAULT_SPRITES = \{[\s\S]*?\}/);
  assert.ok(m, "LOUNGE_VAULT_SPRITES is defined");
  return m[0];
}

const SYMBOL_IDS = ["VAULT", "CROWN", "777", "COCKTAIL", "DICE", "A", "K", "Q", "J", "10", "WILD", "SCATTER"];

test("Lounge Vault 777 symbol sprite entries do not point to image/backdrop assets", () => {
  const body = spriteBody();

  // No symbol ID may map to an image/backdrop/cabinet/promo asset URL.
  assert.ok(
    !/\.(webp|jpeg|jpg|png|gif|avif)\b/.test(body),
    "Lounge Vault sprite map must not reference any image asset",
  );

  // Every symbol ID is present and intentionally null (rendering falls back to
  // dedicated per-symbol SVG via symbolSvgMarkup / createSymbolSvg).
  for (const id of SYMBOL_IDS) {
    const esc = id.replace(/[.]/g, "\\.");
    // Keys are quoted ("777") or unquoted (VAULT); match either form.
    assert.ok(new RegExp(`"?${esc}"?\\s*:\\s*null`).test(body), `sprite entry ${id} is null`);
  }
});

test("Lounge Vault 777 has dedicated per-symbol SVG markup (no composite fallback)", () => {
  const body = spriteBody();
  assert.ok(/realm === "loungevault"/.test(CLUB_JS), "loungevault realm branch exists");
  for (const id of SYMBOL_IDS) {
    const esc = id.replace(/[.]/g, "\\.");
    assert.ok(
      new RegExp(`symbol === "${esc}"`).test(CLUB_JS),
      `symbolSvgMarkup handles ${id}`,
    );
  }
});

test("Lounge Vault 777 VIP host art uses no composite backdrop", () => {
  const m = CLUB_JS.match(/const LOUNGE_VAULT_HOST_ART = \{[\s\S]*?\}/);
  assert.ok(m, "LOUNGE_VAULT_HOST_ART is defined");
  const host = m[0];
  assert.ok(!/\.(webp|jpeg|jpg|png|gif|avif)\b/.test(host), "host art must not reference an image asset");
  for (const state of ["idle", "win", "bigwin"]) {
    assert.ok(new RegExp(`\\b${state}:\\s*null`).test(host), `host art ${state} is null`);
  }
});
