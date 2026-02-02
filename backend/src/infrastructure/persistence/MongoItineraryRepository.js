import mongoose from "mongoose";
import { Itinerary } from "../../domain/entities/Itinerary.js";
import { PriceRule } from "../../domain/value-objects/PriceRule.js";

const TierSchema = new mongoose.Schema(
  {
    minPeople: Number,
    maxPeople: Number,
    pricePerPerson: Number,
  },
  { _id: false },
);

const DaySchema = new mongoose.Schema(
  {
    day: Number,
    title: String,
    description: String,
    altitude: Number,
  },
  { _id: false },
);

const ItinerarySchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    title: String,
    summary: String,
    season: String,
    difficulty: { type: String, enum: ["Easy", "Moderate", "Challenging"] },
    durationDays: Number,
    basePrice: Number,
    tiers: [TierSchema],
    days: [DaySchema],
    image: String,
    gallery: [String],
  },
  { timestamps: true },
);

const ItineraryModel = mongoose.models.Itinerary || mongoose.model("Itinerary", ItinerarySchema);

export class MongoItineraryRepository {
  async list() {
    const docs = await ItineraryModel.find({}).lean();
    return docs.map((d) => this.toDomain(d));
  }

  async findById(id) {
    const doc = await ItineraryModel.findById(id).lean();
    return doc ? this.toDomain(doc) : undefined;
  }

  async save(itinerary) {
    await ItineraryModel.findByIdAndUpdate(itinerary.id, this.toPersistence(itinerary), { upsert: true, new: true, setDefaultsOnInsert: true });
  }

  async update(itinerary) {
    await ItineraryModel.findByIdAndUpdate(itinerary.id, this.toPersistence(itinerary), { upsert: true });
  }

  async delete(id) {
    await ItineraryModel.findByIdAndDelete(id);
  }

  toDomain(doc) {
    const priceRule = new PriceRule(doc.basePrice, doc.tiers || []);
    return new Itinerary({
      id: doc._id,
      title: doc.title,
      summary: doc.summary,
      season: doc.season,
      difficulty: doc.difficulty,
      durationDays: doc.durationDays,
      priceRule,
      days: doc.days || [],
      image: doc.image,
      gallery: doc.gallery || [],
    });
  }

  toPersistence(itinerary) {
    return {
      _id: itinerary.id,
      title: itinerary.title,
      summary: itinerary.summary,
      season: itinerary.season,
      difficulty: itinerary.difficulty,
      durationDays: itinerary.durationDays,
      basePrice: itinerary.priceRule.basePrice,
      tiers: itinerary.priceRule.tiers || [],
      days: itinerary.days,
      image: itinerary.image,
      gallery: itinerary.gallery || [],
    };
  }
}
