import { nanoid } from "nanoid";
import { Itinerary } from "../../domain/entities/Itinerary.js";
import { PriceRule } from "../../domain/value-objects/PriceRule.js";

export class AdminCreateItineraryUseCase {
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
        metadata: { resource: "Itinerary", operation: "CREATE" },
      });
      throw new Error("Unauthorized");
    }

    const priceRule = new PriceRule(input.basePrice, input.tiers);
    const itinerary = new Itinerary({
      id: nanoid(),
      title: input.title,
      summary: input.summary,
      season: input.season,
      difficulty: input.difficulty,
      durationDays: input.durationDays,
      priceRule,
      days: input.days,
      image: input.image,
      gallery: input.gallery || [],
    });
    await this.itineraries.save(itinerary);
    await this.audit.log({
      userId: admin.id,
      role: admin.role.toString(),
      action: "ADMIN_CREATE_ITINERARY",
      ip: context.ip,
      userAgent: context.userAgent,
      metadata: { itineraryId: itinerary.id },
    });
    return itinerary;
  }
}
