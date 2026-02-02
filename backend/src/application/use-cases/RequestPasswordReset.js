import { Email } from "../../domain/value-objects/Email.js";

export class RequestPasswordResetUseCase {
  constructor(users, verification, mailer, audit) {
    this.users = users;
    this.verification = verification;
    this.mailer = mailer;
    this.audit = audit;
  }

  async execute(input, context) {
    const email = Email.create(input.email);
    const user = await this.users.findByEmail(email);
    if (!user) return;
    const token = await this.verification.issuePasswordReset(email.toString());
    await this.mailer.sendMail({
      to: email.toString(),
      subject: "Tour Explor password reset",
      body: `Reset token: ${token}`,
    });
    await this.audit.log({
      userId: user.id,
      role: user.role.toString(),
      action: "PROFILE_UPDATED",
      ip: context.ip,
      userAgent: context.userAgent,
      metadata: { event: "PASSWORD_RESET_REQUEST" },
    });
  }
}
