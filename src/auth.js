import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 64;
const SCRYPT_OPTIONS = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export function normalizeEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

export function normalizeIdentifier(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function validateUsername(username) {
  if (typeof username !== "string") {
    return "Enter a valid username.";
  }
  const trimmed = username.trim();
  if (
    trimmed.length < 3 ||
    trimmed.length > 32 ||
    trimmed.includes("@") ||
    !/^[A-Za-z0-9_.-]+$/.test(trimmed)
  ) {
    return "Username must be 3–32 characters using letters, numbers, ., _, or -.";
  }
  return null;
}

export function validateCredentials({ email, username, password, displayName }) {
  const normalizedEmail = normalizeEmail(email);
  if (normalizedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return "Enter a valid email address.";
  }
  if (username !== undefined && username !== null && String(username).trim() !== "") {
    const usernameError = validateUsername(String(username));
    if (usernameError) return usernameError;
  }
  if (typeof password !== "string" || password.length < 12 || password.length > 128) {
    return "Password must be 12–128 characters long.";
  }
  if (displayName !== undefined && (
    typeof displayName !== "string"
    || displayName.trim().length < 3
    || displayName.trim().length > 20
    || !/^[A-Za-z0-9 _-]+$/.test(displayName.trim())
  )) {
    return "Display name must be 3–20 characters using letters, numbers, spaces, _ or -.";
  }
  return null;
}

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, KEY_LENGTH, SCRYPT_OPTIONS);
  return { salt: salt.toString("hex"), hash: Buffer.from(hash).toString("hex") };
}

export async function verifyPassword(password, saltHex, hashHex) {
  const expected = Buffer.from(hashHex, "hex");
  if (expected.length !== KEY_LENGTH) return false;
  const actual = Buffer.from(await scryptAsync(password, Buffer.from(saltHex, "hex"), KEY_LENGTH, SCRYPT_OPTIONS));
  return timingSafeEqual(actual, expected);
}
