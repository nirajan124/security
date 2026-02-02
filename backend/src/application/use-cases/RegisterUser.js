import { nanoid } from "nanoid";
import { User } from "../../domain/entities/User.js";
import { Email } from "../../domain/value-objects/Email.js";
import { Role } from "../../domain/value-objects/Role.js";

export class RegisterUserUseCase {
  constructor(userRepo, passwordPolicy, hasher, mailer, verificationStore, audit, mfa) {
    this.userRepo = userRepo;
    this.passwordPolicy = passwordPolicy;
    this.hasher = hasher;
    this.mailer = mailer;
    this.verificationStore = verificationStore;
    this.audit = audit;
    this.mfa = mfa;
  }

  async execute(input, context) {
    const email = Email.create(input.email);
    const existing = await this.userRepo.findByEmail(email);
    if (existing) throw new Error("Email already registered");

    this.passwordPolicy.validate(input.password);
    const hashed = await this.hasher.hash(input.password);
    const now = Date.now();
    const passwordRecord = { hash: hashed, changedAt: now };
    const mfaSecret = (await this.mfa.generateSecret(email.toString())).secret;
    const user = new User({
      id: nanoid(),
      email,
      passwordHistory: [passwordRecord],
      passwordExpiresAt: now + this.passwordPolicy.expiresInMs(),
      profile: { fullName: input.fullName },
      role: Role.user(),
      verified: false,
      mfaSecret,
    });

    await this.userRepo.save(user);
    const verificationToken = await this.verificationStore.issueVerification(user.id);
    await this.mailer.sendMail({
      to: user.email.toString(),
      subject: "Verify your Tour Explor account",
      body: `Welcome! Verify using token: ${verificationToken}. Enroll MFA with secret: ${mfaSecret}`,
    });
    await this.audit.log({
      userId: user.id,
      role: user.role.toString(),
      action: "LOGIN_SUCCESS",
      ip: context.ip,
      userAgent: context.userAgent,
      metadata: { event: "REGISTER" },
    });
    return { user, verificationToken, mfaSecret };
  }
}
