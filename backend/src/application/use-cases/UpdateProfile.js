export class UpdateProfileUseCase {
  constructor(users, audit) {
    this.users = users;
    this.audit = audit;
  }

  async execute(input, context) {
    const user = await this.users.findById(input.userId);
    if (!user) throw new Error("User not found");
    if (context.role !== user.role.toString()) throw new Error("Role mismatch");

    user.profile = {
      fullName: input.profile.fullName,
      phone: input.profile.phone,
      emergencyContact: input.profile.emergencyContact,
      preferences: input.profile.preferences,
      photoUrl: input.profile.photoUrl,
    };
    await this.users.update(user);
    await this.audit.log({
      userId: user.id,
      role: user.role.toString(),
      action: "PROFILE_UPDATED",
      ip: context.ip,
      userAgent: context.userAgent,
      metadata: { fields: Object.keys(input.profile) },
    });
  }
}
