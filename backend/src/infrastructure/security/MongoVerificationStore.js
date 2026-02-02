import mongoose from "mongoose";
import crypto from "crypto";

const VerificationSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    token: { type: String, required: true },
    expiresAt: { type: Date, default: () => new Date(Date.now() + 1000 * 60 * 60) },
  },
  { timestamps: false },
);
VerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const PasswordResetSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    token: { type: String, required: true },
    expiresAt: { type: Date, default: () => new Date(Date.now() + 1000 * 60 * 30) },
  },
  { timestamps: false },
);
PasswordResetSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const VerificationModel = mongoose.models.Verification || mongoose.model("Verification", VerificationSchema);
const PasswordResetModel = mongoose.models.PasswordReset || mongoose.model("PasswordReset", PasswordResetSchema);

export class MongoVerificationStore {
  async issueVerification(userId) {
    const token = crypto.randomBytes(6).toString("hex");
    await VerificationModel.findByIdAndUpdate(userId, { _id: userId, token, expiresAt: new Date(Date.now() + 1000 * 60 * 60) }, { upsert: true });
    return token;
  }

  async consumeVerification(userId, token) {
    const doc = await VerificationModel.findById(userId);
    if (doc && doc.token === token) {
      await VerificationModel.findByIdAndDelete(userId);
      return true;
    }
    return false;
  }

  async issuePasswordReset(email) {
    const token = crypto.randomBytes(5).toString("hex");
    await PasswordResetModel.findByIdAndUpdate(email, { _id: email, token, expiresAt: new Date(Date.now() + 1000 * 60 * 30) }, { upsert: true });
    return token;
  }

  async consumePasswordReset(email, token) {
    const doc = await PasswordResetModel.findById(email);
    if (doc && doc.token === token) {
      await PasswordResetModel.findByIdAndDelete(email);
      return true;
    }
    return false;
  }
}
