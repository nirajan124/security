import { test } from "node:test";
import assert from "node:assert/strict";
import { InMemoryVerificationStore } from "../src/infrastructure/security/InMemoryVerificationStore.js";

test("InMemoryVerificationStore issues and consumes verification tokens", async () => {
  const store = new InMemoryVerificationStore();
  const token = await store.issueVerification("user-1");
  assert.equal(await store.consumeVerification("user-1", token), true);
  assert.equal(await store.consumeVerification("user-1", token), false);
});

test("InMemoryVerificationStore issues and consumes password reset tokens", async () => {
  const store = new InMemoryVerificationStore();
  const token = await store.issuePasswordReset("test@example.com");
  assert.equal(await store.consumePasswordReset("test@example.com", token), true);
  assert.equal(await store.consumePasswordReset("test@example.com", token), false);
});
