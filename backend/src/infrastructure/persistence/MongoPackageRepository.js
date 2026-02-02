import mongoose from "mongoose";
import { Package } from "../../domain/entities/Package.js";

const PackageSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    name: String,
    durationDays: Number,
    difficulty: String,
    startingPrice: Number,
    shortDescription: String,
    heroImageUrl: String,
  },
  { timestamps: false },
);

const PackageModel = mongoose.models.Package || mongoose.model("Package", PackageSchema);

export class MongoPackageRepository {
  async save(pkg) {
    await PackageModel.create(this.toPersistence(pkg));
  }

  async findById(id) {
    const doc = await PackageModel.findById(id).lean();
    return doc ? this.toDomain(doc) : undefined;
  }

  async listAll() {
    const docs = await PackageModel.find({}).lean();
    return docs.map((doc) => this.toDomain(doc));
  }

  toDomain(doc) {
    return new Package({
      id: doc._id,
      name: doc.name,
      durationDays: doc.durationDays,
      difficulty: doc.difficulty,
      startingPrice: doc.startingPrice,
      shortDescription: doc.shortDescription,
      heroImageUrl: doc.heroImageUrl,
    });
  }

  toPersistence(pkg) {
    return {
      _id: pkg.id,
      name: pkg.name,
      durationDays: pkg.durationDays,
      difficulty: pkg.difficulty.toString(),
      startingPrice: pkg.startingPrice.toNumber(),
      shortDescription: pkg.shortDescription,
      heroImageUrl: pkg.heroImageUrl,
    };
  }
}
