import { nanoid } from "nanoid";
import { Guide } from "../../domain/entities/Guide.js";

export class AdminCreateGuideUseCase {
  constructor(guides, users, audit) {
    this.guides = guides;
    this.users = users;
    this.audit = audit;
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
        metadata: { resource: "Guide", operation: "CREATE" },
      });
      throw new Error("Unauthorized");
    }
    const guide = new Guide({
      id: nanoid(),
      name: input.name,
      experienceYears: input.experienceYears,
      specialties: input.specialties,
      certifications: input.certifications,
    });
    await this.guides.save(guide);
    await this.audit.log({
      userId: admin.id,
      role: admin.role.toString(),
      action: "ADMIN_CREATE_GUIDE",
      ip: context.ip,
      userAgent: context.userAgent,
      metadata: { guideId: guide.id },
    });
    return guide;
  }
}
