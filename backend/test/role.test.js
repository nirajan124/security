import { test } from "node:test";
import assert from "node:assert/strict";
import { Role } from "../src/domain/value-objects/Role.js";

test("Role helpers create expected values", () => {
  assert.equal(Role.user().toString(), "USER");
  assert.equal(Role.admin().toString(), "ADMIN");
  assert.ok(Role.admin().isAdmin());
});

test("Role rejects invalid values", () => {
  assert.throws(() => Role.from("GUEST"), /Invalid role/);
});
