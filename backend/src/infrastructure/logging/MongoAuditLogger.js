import mongoose from "mongoose";

const AuditLogSchema = new mongoose.Schema(
  {
    action: String,
    userId: String,
    role: String,
    ip: String,
    userAgent: String,
    metadata: Object,
    createdAt: { type: Number, default: () => Date.now() },
  },
  { timestamps: false },
);

const AuditLogModel = mongoose.models.AuditLog || mongoose.model("AuditLog", AuditLogSchema);

export class MongoAuditLogger {
  async log(entry) {
    await AuditLogModel.create({
      action: entry.action,
      userId: entry.userId,
      role: entry.role,
      ip: entry.ip,
      userAgent: entry.userAgent,
      metadata: entry.metadata ?? {},
      createdAt: Date.now(),
    });
  }

  async list() {
    const docs = await AuditLogModel.find({}).sort({ createdAt: -1 }).lean();
    return docs.map((d) => ({
      id: d._id.toString(),
      userId: d.userId,
      role: d.role,
      action: d.action,
      ip: d.ip,
      userAgent: d.userAgent,
      metadata: d.metadata || {},
      createdAt: d.createdAt,
    }));
  }
}
