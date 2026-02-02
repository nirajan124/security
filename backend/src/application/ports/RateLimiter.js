export class RateLimiter {
  async consume(_key, _weight) {
    throw new Error("Not implemented");
  }
}
