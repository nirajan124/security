import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";
import { AesGcmEncryption } from "../src/infrastructure/security/AesGcmEncryption.js";

test("AesGcmEncryption encrypts and decrypts", async () => {
  const key = crypto.randomBytes(32);
  const enc = new AesGcmEncryption(key);
  const payload = "sensitive-profile-data";
  const { ciphertext, iv } = await enc.encrypt(payload);
  const decrypted = await enc.decrypt(ciphertext, iv);
  assert.equal(decrypted, payload);
});

test("AesGcmEncryption enforces 32-byte keys", () => {
  assert.throws(() => new AesGcmEncryption(crypto.randomBytes(16)), /32 byte key/);
});
