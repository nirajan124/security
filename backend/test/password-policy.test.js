import { test } from "node:test";
import assert from "node:assert/strict";
import { PasswordPolicy } from "../src/domain/value-objects/PasswordPolicy.js";

const policy = new PasswordPolicy({
  minLength: 12,
  requireUpper: true,
  requireLower: true,
  requireDigit: true,
  requireSymbol: true,
  expiresInDays: 90,
  history: 5,
});

test("PasswordPolicy accepts strong passwords", () => {
  assert.doesNotThrow(() => policy.validate("StrongPass!234"));
});

test("PasswordPolicy rejects weak passwords", () => {
  assert.throws(() => policy.validate("short"), /Password too short/);
  assert.throws(() => policy.validate("alllowercase!234"), /uppercase/);
  assert.throws(() => policy.validate("ALLUPPERCASE!234"), /lowercase/);
  assert.throws(() => policy.validate("NoDigitsHere!"), /digit/);
  assert.throws(() => policy.validate("NoSymbol12345"), /symbol/);
});
