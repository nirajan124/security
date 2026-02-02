import { test } from "node:test";
import assert from "node:assert/strict";
import { PriceRule } from "../src/domain/value-objects/PriceRule.js";

test("PriceRule uses base price without tiers", () => {
  const rule = new PriceRule(100);
  assert.equal(rule.calculate(3), 300);
});

test("PriceRule applies tier when group size matches", () => {
  const rule = new PriceRule(100, [{ minPeople: 4, maxPeople: 6, pricePerPerson: 80 }]);
  assert.equal(rule.calculate(5), 400);
});

test("PriceRule validates inputs", () => {
  assert.throws(() => new PriceRule(0), /Base price must be positive/);
  const rule = new PriceRule(100);
  assert.throws(() => rule.calculate(0), /Group size must be positive/);
});
