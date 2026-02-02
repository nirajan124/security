export class VerifyEmailUseCase {
  constructor(users, verification, audit) {
    this.users = users;
    this.verification = verification;
    this.audit = audit;
  }

  async execute(input, context) {
    const user = await this.users.findById(input.userId);
    if (!user) throw new Error("Unknown account");
    const ok = await this.verification.consumeVerification(user.id, input.token);
    if (!ok) throw new Error("Invalid verification token");
    user.verified = true;
    await this.users.update(user);
    await this.audit.log({
      userId: user.id,
      role: user.role.toString(),
      action: "PROFILE_UPDATED",
      ip: context.ip,
      userAgent: context.userAgent,
      metadata: { event: "EMAIL_VERIFIED" },
    });
  }
}
