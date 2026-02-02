import { Email } from "../../domain/value-objects/Email.js";

export class ResetPasswordUseCase {
  constructor(users, verification, policy, hasher, audit) {
    this.users = users;
    this.verification = verification;
    this.policy = policy;
    this.hasher = hasher;
    this.audit = audit;
  }

  async execute(input, context) {
    const email = Email.create(input.email);
    const user = await this.users.findByEmail(email);
    if (!user) throw new Error("Invalid reset request");
    const ok = await this.verification.consumePasswordReset(email.toString(), input.token);
    if (!ok) throw new Error("Invalid reset token");
    this.policy.validate(input.newPassword);
    const historyToCheck = user.passwordHistory.slice(0, this.policy.historyCount());
    for (const record of historyToCheck) {
      const reused = await this.hasher.verify(record.hash, input.newPassword);
      if (reused) throw new Error("Password reuse detected");
    }
    const now = Date.now();
    const hashed = await this.hasher.hash(input.newPassword);
    const newRecord = { hash: hashed, changedAt: now };
    user.passwordHistory.unshift(newRecord);
    user.passwordHistory = user.passwordHistory.slice(0, 10);
    user.passwordExpiresAt = now + this.policy.expiresInMs();
    user.failedLoginAttempts = 0;
    user.lockedUntil = undefined;
    await this.users.update(user);
    await this.audit.log({
      userId: user.id,
      role: user.role.toString(),
      action: "PROFILE_UPDATED",
      ip: context.ip,
      userAgent: context.userAgent,
      metadata: { event: "PASSWORD_RESET" },
    });
  }
}
