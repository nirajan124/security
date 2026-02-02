export class InMemoryBookingRepository {
  constructor() {
    this.bookings = new Map();
  }

  async save(booking) {
    this.bookings.set(booking.id, booking);
  }

  async listByUser(userId) {
    return Array.from(this.bookings.values()).filter((b) => b.userId === userId);
  }

  async listAll() {
    return Array.from(this.bookings.values());
  }
}
