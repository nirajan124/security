import { test } from "node:test";
import assert from "node:assert/strict";
import { InMemoryRateLimiter } from "../src/infrastructure/security/InMemoryRateLimiter.js";

test("InMemoryRateLimiter blocks when tokens exhausted", async () => {
  const limiter = new InMemoryRateLimiter({ maxTokens: 2, windowMs: 1000 });
  assert.equal((await limiter.consume("ip")).allowed, true);
  assert.equal((await limiter.consume("ip")).allowed, true);
  const blocked = await limiter.consume("ip");
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterMs > 0);
});
