export class VerifyMfaUseCase {
  constructor(userRepo, mfa, sessions, audit, sessionConfig) {
    this.userRepo = userRepo;
    this.mfa = mfa;
    this.sessions = sessions;
    this.audit = audit;
    this.sessionConfig = sessionConfig;
  }

  async execute(input, context) {
    const user = await this.userRepo.findById(input.userId);
    if (!user || !user.mfaSecret) throw new Error("Invalid MFA context");

    const valid = await this.mfa.verify(input.token, user.mfaSecret);
    if (!valid) {
      await this.audit.log({
        userId: user.id,
        role: user.role.toString(),
        action: "MFA_FAILURE",
        ip: context.ip,
        userAgent: context.userAgent,
      });
      throw new Error("Invalid MFA token");
    }

    const now = Date.now();
    const sessionId = await this.sessions.create({
      userId: user.id,
      role: user.role.toString(),
      createdAt: now,
      lastActivity: now,
      expiresAt: now + this.sessionConfig.absoluteTimeoutMs,
      mfaVerified: true,
      ip: context.ip,
      userAgent: context.userAgent,
    });

    await this.audit.log({
      userId: user.id,
      role: user.role.toString(),
      action: "MFA_VERIFIED",
      ip: context.ip,
      userAgent: context.userAgent,
    });

    return { sessionId };
  }
}
