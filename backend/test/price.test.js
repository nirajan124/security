import { test } from "node:test";
import assert from "node:assert/strict";
import { Price } from "../src/domain/value-objects/Price.js";

test("Price validates and converts values", () => {
  assert.equal(Price.from("12.5").toNumber(), 12.5);
  assert.throws(() => Price.from(0), /Invalid price/);
  assert.throws(() => Price.from("NaN"), /Invalid price/);
});
