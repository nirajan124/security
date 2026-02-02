import mongoose from "mongoose";
import { ContactMessage } from "../../domain/entities/ContactMessage.js";

const ContactSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    name: String,
    email: String,
    message: String,
    createdAt: { type: Number, default: () => Date.now() },
    ip: String,
    userAgent: String,
  },
  { timestamps: false },
);

const ContactModel = mongoose.models.ContactMessage || mongoose.model("ContactMessage", ContactSchema);

export class MongoContactRepository {
  async save(message) {
    await ContactModel.create(this.toPersistence(message));
  }

  async listAll() {
    const docs = await ContactModel.find({}).lean();
    return docs.map((doc) => this.toDomain(doc));
  }

  toDomain(doc) {
    return new ContactMessage({
      id: doc._id,
      name: doc.name,
      email: doc.email,
      message: doc.message,
      createdAt: doc.createdAt,
      ip: doc.ip,
      userAgent: doc.userAgent,
    });
  }

  toPersistence(message) {
    return {
      _id: message.id,
      name: message.name,
      email: message.email,
      message: message.message,
      createdAt: message.createdAt,
      ip: message.ip,
      userAgent: message.userAgent,
    };
  }
}
