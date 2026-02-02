import { nanoid } from "nanoid";

export class InMemoryVerificationStore {
  constructor() {
    this.verification = new Map();
    this.passwordResets = new Map();
  }

  async issueVerification(userId) {
    const token = nanoid(12);
    this.verification.set(userId, token);
    return token;
  }

  async consumeVerification(userId, token) {
    const stored = this.verification.get(userId);
    if (stored && stored === token) {
      this.verification.delete(userId);
      return true;
    }
    return false;
  }

  async issuePasswordReset(email) {
    const token = nanoid(10);
    this.passwordResets.set(email, token);
    return token;
  }

  async consumePasswordReset(email, token) {
    const stored = this.passwordResets.get(email);
    if (stored && stored === token) {
      this.passwordResets.delete(email);
      return true;
    }
    return false;
  }
}
