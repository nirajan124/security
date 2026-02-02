import mongoose from "mongoose";
import crypto from "crypto";

const SessionSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    userId: String,
    role: String,
    createdAt: Number,
    lastActivity: Number,
    expiresAt: Number,
    mfaVerified: Boolean,
    ip: String,
    userAgent: String,
  },
  { timestamps: false },
);
SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const SessionModel = mongoose.models.Session || mongoose.model("Session", SessionSchema);

export class MongoSessionStore {
  async create(session) {
    const id = crypto.randomUUID();
    await SessionModel.create({ _id: id, ...session });
    return id;
  }

  async get(sessionId) {
    const doc = await SessionModel.findById(sessionId).lean();
    if (!doc) return undefined;
    if (Date.now() > doc.expiresAt) {
      await this.destroy(sessionId);
      return undefined;
    }
    return this.toDomain(doc);
  }

  async renew(sessionId, update) {
    const session = await this.get(sessionId);
    if (!session) return;
    const next = { ...session, ...update, lastActivity: Date.now() };
    await SessionModel.findByIdAndUpdate(sessionId, { ...next, _id: sessionId });
  }

  async destroy(sessionId) {
    await SessionModel.findByIdAndDelete(sessionId);
  }

  async rotate(sessionId, data) {
    await this.destroy(sessionId);
    return this.create(data);
  }

  toDomain(doc) {
    return {
      userId: doc.userId,
      role: doc.role,
      createdAt: doc.createdAt,
      lastActivity: doc.lastActivity,
      expiresAt: doc.expiresAt,
      mfaVerified: doc.mfaVerified,
      ip: doc.ip,
      userAgent: doc.userAgent,
    };
  }
}
