import { test } from "node:test";
import assert from "node:assert/strict";
import { InMemoryAuditLogger } from "../src/infrastructure/logging/InMemoryAuditLogger.js";

test("InMemoryAuditLogger stores entries", async () => {
  const logger = new InMemoryAuditLogger();
  await logger.log({
    userId: "u1",
    role: "USER",
    action: "LOGIN_SUCCESS",
    ip: "127.0.0.1",
    userAgent: "test",
    metadata: { sample: true },
  });
  const entries = await logger.list();
  assert.equal(entries.length, 1);
  assert.equal(entries[0].userId, "u1");
});
