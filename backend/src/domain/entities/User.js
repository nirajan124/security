import { Role } from "../value-objects/Role.js";

export class User {
  constructor(params) {
    this.id = params.id;
    this.email = params.email;
    this.role = params.role ?? Role.user();
    this.mfaSecret = params.mfaSecret;
    this.verified = params.verified ?? false;
    this.passwordHistory = params.passwordHistory;
    this.passwordExpiresAt = params.passwordExpiresAt;
    this.profile = params.profile;
    this.failedLoginAttempts = params.failedLoginAttempts ?? 0;
    this.lockedUntil = params.lockedUntil;
  }

  requiresPasswordRotation(now) {
    return now >= this.passwordExpiresAt;
  }

  isLocked(now) {
    return !!(this.lockedUntil && now < this.lockedUntil);
  }
}
