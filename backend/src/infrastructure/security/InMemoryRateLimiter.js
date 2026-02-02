export class InMemoryRateLimiter {
  constructor(options) {
    this.store = new Map();
    this.maxTokens = options.maxTokens;
    this.windowMs = options.windowMs;
  }

  async consume(key, weight = 1) {
    const now = Date.now();
    const entry = this.store.get(key);
    if (!entry || entry.resetAt <= now) {
      this.store.set(key, { tokens: this.maxTokens - weight, resetAt: now + this.windowMs });
      return { allowed: true, retryAfterMs: 0 };
    }
    if (entry.tokens - weight < 0) {
      return { allowed: false, retryAfterMs: entry.resetAt - now };
    }
    entry.tokens -= weight;
    this.store.set(key, entry);
    return { allowed: true, retryAfterMs: 0 };
  }
}
