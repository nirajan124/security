export class AdminDeleteGuideUseCase {
  constructor(guides, audit, users) {
    this.guides = guides;
    this.audit = audit;
    this.users = users;
  }

  async execute(input, context) {
    const admin = await this.users.findById(input.adminId);
    if (!admin || !admin.role.isAdmin()) {
      await this.audit.log({
        userId: admin?.id,
        role: admin?.role?.toString(),
        action: "ACCESS_DENIED",
        ip: context.ip,
        userAgent: context.userAgent,
        metadata: { resource: "Guide", operation: "DELETE" },
      });
      throw new Error("Unauthorized");
    }
    const existing = await this.guides.findById(input.guideId);
    if (!existing) throw new Error("Not found");
    await this.guides.delete(input.guideId);
    await this.audit.log({
      userId: admin.id,
      role: admin.role.toString(),
      action: "ADMIN_DELETE_GUIDE",
      ip: context.ip,
      userAgent: context.userAgent,
      metadata: { guideId: input.guideId },
    });
  }
}
