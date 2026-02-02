export class AdminDeleteItineraryUseCase {
  constructor(itineraries, audit, users) {
    this.itineraries = itineraries;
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
        metadata: { resource: "Itinerary", operation: "DELETE" },
      });
      throw new Error("Unauthorized");
    }
    const existing = await this.itineraries.findById(input.itineraryId);
    if (!existing) throw new Error("Not found");
    await this.itineraries.delete(input.itineraryId);
    await this.audit.log({
      userId: admin.id,
      role: admin.role.toString(),
      action: "ADMIN_DELETE_ITINERARY",
      ip: context.ip,
      userAgent: context.userAgent,
      metadata: { itineraryId: input.itineraryId },
    });
  }
}
