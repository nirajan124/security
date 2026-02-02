import { nanoid } from "nanoid";
import { Booking } from "../../domain/entities/Booking.js";

export class BookTripUseCase {
  constructor(bookings, itineraries, users, audit) {
    this.bookings = bookings;
    this.itineraries = itineraries;
    this.users = users;
    this.audit = audit;
  }

  async execute(input, context) {
    const user = await this.users.findById(input.userId);
    if (!user) throw new Error("User not found");
    if (!user.verified) throw new Error("Account not verified");
    const itinerary = await this.itineraries.findById(input.itineraryId);
    if (!itinerary) throw new Error("Itinerary not found");
    const totalPrice = itinerary.priceRule.calculate(input.people);
    const booking = new Booking({
      id: nanoid(),
      userId: user.id,
      itineraryId: itinerary.id,
      people: input.people,
      calculatedTotal: totalPrice,
      status: "CONFIRMED",
    });
    await this.bookings.save(booking);
    await this.audit.log({
      userId: user.id,
      role: user.role.toString(),
      action: "BOOKING_CREATED",
      ip: context.ip,
      userAgent: context.userAgent,
      metadata: { itineraryId: itinerary.id, people: input.people, price: totalPrice },
    });
    return booking;
  }
}
