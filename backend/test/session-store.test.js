import { test } from "node:test";
import assert from "node:assert/strict";
import { InMemorySessionStore } from "../src/infrastructure/security/InMemorySessionStore.js";

test("InMemorySessionStore creates and fetches sessions", async () => {
  const store = new InMemorySessionStore();
  const id = await store.create({ userId: "u1", expiresAt: Date.now() + 1000 });
  const session = await store.get(id);
  assert.equal(session.userId, "u1");
});

test("InMemorySessionStore expires sessions", async () => {
  const store = new InMemorySessionStore();
  const id = await store.create({ userId: "u1", expiresAt: Date.now() - 1 });
  const session = await store.get(id);
  assert.equal(session, undefined);
});
