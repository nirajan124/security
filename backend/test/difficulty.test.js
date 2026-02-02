import { test } from "node:test";
import assert from "node:assert/strict";
import { Difficulty } from "../src/domain/value-objects/Difficulty.js";

test("Difficulty allows known levels", () => {
  Difficulty.allowed().forEach((level) => {
    assert.equal(Difficulty.from(level).toString(), level);
  });
});

test("Difficulty rejects invalid values", () => {
  assert.throws(() => Difficulty.from("Extreme"), /Invalid difficulty/);
});
