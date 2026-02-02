import { Email } from "../../domain/value-objects/Email.js";

export class LoginUserUseCase {
  constructor(userRepo, hasher, audit, limiter) {
    this.userRepo = userRepo;
    this.hasher = hasher;
    this.audit = audit;
    this.limiter = limiter;
  }

  async execute(input, context) {
    const email = Email.create(input.email);
    const rateKeyIp = `ip:${context.ip}:login`;
    const rateKeyUser = `user:${email.toString()}:login`;

    const [ipAllowance, userAllowance] = await Promise.all([
      this.limiter.consume(rateKeyIp),
      this.limiter.consume(rateKeyUser),
    ]);
    if (!ipAllowance.allowed) throw new Error(`Rate limited. Retry after ${ipAllowance.retryAfterMs}ms`);
    if (!userAllowance.allowed) throw new Error(`Rate limited for account. Retry after ${userAllowance.retryAfterMs}ms`);

    const user = await this.userRepo.findByEmail(email);
    const now = Date.now();
    if (!user) {
      await this.audit.log({
        action: "LOGIN_FAILURE",
        ip: context.ip,
        userAgent: context.userAgent,
        metadata: { reason: "USER_NOT_FOUND", email: email.toString() },
      });
      throw new Error("Invalid credentials");
    }

    if (user.isLocked(now)) {
      await this.audit.log({
        userId: user.id,
        role: user.role.toString(),
        action: "LOGIN_FAILURE",
        ip: context.ip,
        userAgent: context.userAgent,
        metadata: { reason: "LOCKED", lockedUntil: user.lockedUntil },
      });
      throw new Error(`Account locked until ${user.lockedUntil}`);
    }

    if (user.requiresPasswordRotation(now)) {
      await this.audit.log({
        userId: user.id,
        role: user.role.toString(),
        action: "LOGIN_FAILURE",
        ip: context.ip,
        userAgent: context.userAgent,
        metadata: { reason: "PASSWORD_EXPIRED" },
      });
      throw new Error("Password expired. Reset required.");
    }

    const lastPassword = user.passwordHistory[0];
    if (!lastPassword) throw new Error("Password not set");
    const valid = await this.hasher.verify(lastPassword.hash, input.password);
    if (!valid) {
      user.failedLoginAttempts += 1;
      const backoffMs = Math.min(500 * Math.pow(user.failedLoginAttempts, 2), 30_000);
      const lockoutMs = user.failedLoginAttempts >= 5 ? 15 * 60 * 1000 : backoffMs;
      user.lockedUntil = now + lockoutMs;
      await this.userRepo.update(user);
      await this.audit.log({
        userId: user.id,
        role: user.role.toString(),
        action: "LOGIN_FAILURE",
        ip: context.ip,
        userAgent: context.userAgent,
        metadata: { reason: "BAD_PASSWORD", attempts: user.failedLoginAttempts, lockedUntil: user.lockedUntil },
      });
      throw new Error("Invalid credentials");
    }

    user.failedLoginAttempts = 0;
    user.lockedUntil = undefined;
    await this.userRepo.update(user);

    await this.audit.log({
      userId: user.id,
      role: user.role.toString(),
      action: "LOGIN_SUCCESS",
      ip: context.ip,
      userAgent: context.userAgent,
      metadata: { verified: user.verified },
    });

    return {
      userId: user.id,
      requiresMfa: true,
      lockedUntil: user.lockedUntil,
    };
  }
}
