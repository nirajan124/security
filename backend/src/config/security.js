import crypto from "crypto";
import { PasswordPolicy } from "../domain/value-objects/PasswordPolicy.js";

export const passwordPolicy = new PasswordPolicy({
  minLength: 12,
  requireUpper: true,
  requireLower: true,
  requireDigit: true,
  requireSymbol: true,
  expiresInDays: 90,
  history: 5,
});

export const sessionConfig = {
  idleTimeoutMs: 15 * 60 * 1000,
  absoluteTimeoutMs: 8 * 60 * 60 * 1000,
};

// Derive a 32-byte AES key from env; fall back to a stable dev key to keep tests running.
const profileKeyMaterial = process.env.PROFILE_ENCRYPTION_KEY || "dev-profile-key-change-me";
export const profileEncryptionKey = crypto.createHash("sha256").update(profileKeyMaterial).digest();

// Default to secure cookies in production; allow HTTP on localhost so session works.
export const secureCookie =
  process.env.COOKIE_SECURE === "true" ||
  (process.env.COOKIE_SECURE !== "false" && process.env.NODE_ENV === "production");
