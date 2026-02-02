import mongoose from "mongoose";
import { Guide } from "../../domain/entities/Guide.js";

const GuideSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    name: String,
    experienceYears: Number,
    specialties: [String],
    certifications: [String],
    image: String,
  },
  { timestamps: true },
);

const GuideModel = mongoose.models.Guide || mongoose.model("Guide", GuideSchema);

export class MongoGuideRepository {
  async list() {
    const docs = await GuideModel.find({}).lean();
    return docs.map((d) => this.toDomain(d));
  }

  async findById(id) {
    const doc = await GuideModel.findById(id).lean();
    return doc ? this.toDomain(doc) : undefined;
  }

  async save(guide) {
    await GuideModel.findByIdAndUpdate(guide.id, this.toPersistence(guide), { upsert: true, new: true, setDefaultsOnInsert: true });
  }

  async update(guide) {
    await GuideModel.findByIdAndUpdate(guide.id, this.toPersistence(guide), { upsert: true });
  }

  async delete(id) {
    await GuideModel.findByIdAndDelete(id);
  }

  toDomain(doc) {
    return new Guide({
      id: doc._id,
      name: doc.name,
      experienceYears: doc.experienceYears,
      specialties: doc.specialties || [],
      certifications: doc.certifications || [],
      image: doc.image,
    });
  }

  toPersistence(guide) {
    return {
      _id: guide.id,
      name: guide.name,
      experienceYears: guide.experienceYears,
      specialties: guide.specialties,
      certifications: guide.certifications,
      image: guide.image,
    };
  }
}
