import { test } from "node:test";
import assert from "node:assert/strict";
import { Email } from "../src/domain/value-objects/Email.js";

test("Email normalizes and validates", () => {
  const email = Email.create("  Test@Example.com ");
  assert.equal(email.toString(), "test@example.com");
});

test("Email rejects invalid format", () => {
  assert.throws(() => Email.create("not-an-email"), /Invalid email format/);
});
