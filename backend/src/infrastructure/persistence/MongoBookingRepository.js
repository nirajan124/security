import mongoose from "mongoose";
import { Booking } from "../../domain/entities/Booking.js";

const BookingSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    userId: String,
    itineraryId: String,
    people: Number,
    totalPrice: Number,
    status: { type: String, enum: ["PENDING_MFA", "CONFIRMED", "CANCELLED"], default: "PENDING_MFA" },
    createdAt: { type: Number, default: () => Date.now() },
  },
  { timestamps: false },
);

const BookingModel = mongoose.models.Booking || mongoose.model("Booking", BookingSchema);

export class MongoBookingRepository {
  async save(booking) {
    await BookingModel.create(this.toPersistence(booking));
  }

  async listByUser(userId) {
    const docs = await BookingModel.find({ userId }).lean();
    return docs.map((d) => this.toDomain(d));
  }

  async listAll() {
    const docs = await BookingModel.find({}).lean();
    return docs.map((d) => this.toDomain(d));
  }

  toDomain(doc) {
    return new Booking({
      id: doc._id,
      userId: doc.userId,
      itineraryId: doc.itineraryId,
      people: doc.people,
      calculatedTotal: doc.totalPrice ?? doc.calculatedTotal,
      status: doc.status,
      createdAt: doc.createdAt,
    });
  }

  toPersistence(booking) {
    return {
      _id: booking.id,
      userId: booking.userId,
      itineraryId: booking.itineraryId,
      people: booking.people,
      totalPrice: booking.calculatedTotal ?? booking.totalPrice,
      status: booking.status,
      createdAt: booking.createdAt,
    };
  }
}
