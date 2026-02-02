import mongoose from "mongoose";
import { User } from "../../domain/entities/User.js";
import { Email } from "../../domain/value-objects/Email.js";
import { Role } from "../../domain/value-objects/Role.js";

const PasswordHistorySchema = new mongoose.Schema(
  {
    hash: { type: String, required: true },
    changedAt: { type: Number, required: true },
  },
  { _id: false },
);

const UserSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    role: { type: String, enum: ["USER", "ADMIN"], default: "USER" },
    mfaSecret: String,
    verified: { type: Boolean, default: false },
    passwordHistory: { type: [PasswordHistorySchema], default: [] },
    passwordExpiresAt: { type: Number, required: true },
    profileCiphertext: { type: String, required: true },
    profileIv: { type: String, required: true },
    failedLoginAttempts: { type: Number, default: 0 },
    lockedUntil: Number,
  },
  { timestamps: true },
);

const UserModel = mongoose.models.User || mongoose.model("User", UserSchema);

export class MongoUserRepository {
  constructor(encryption) {
    this.encryption = encryption;
  }

  async findByEmail(email) {
    const doc = await UserModel.findOne({ email: email.toString() }).lean();
    return doc ? await this.toDomain(doc) : undefined;
  }

  async findById(id) {
    const doc = await UserModel.findById(id).lean();
    return doc ? await this.toDomain(doc) : undefined;
  }

  async save(user) {
    const payload = await this.toPersistence(user);
    await UserModel.findByIdAndUpdate(user.id, payload, { upsert: true, new: true, setDefaultsOnInsert: true });
  }

  async update(user) {
    const payload = await this.toPersistence(user);
    await UserModel.findByIdAndUpdate(user.id, payload, { upsert: true });
  }

  async list() {
    const docs = await UserModel.find({}).lean();
    return Promise.all(docs.map((d) => this.toDomain(d)));
  }

  async toDomain(doc) {
    let profile = {};
    if (doc.profileCiphertext && doc.profileIv) {
      try {
        profile = JSON.parse(await this.encryption.decrypt(doc.profileCiphertext, doc.profileIv));
      } catch {
        profile = {};
      }
    } else if (doc.profile) {
      profile = doc.profile;
    }
    return new User({
      id: doc._id.toString(),
      email: Email.create(doc.email),
      role: Role.from(doc.role),
      mfaSecret: doc.mfaSecret,
      verified: doc.verified,
      passwordHistory: doc.passwordHistory,
      passwordExpiresAt: doc.passwordExpiresAt,
      profile,
      failedLoginAttempts: doc.failedLoginAttempts,
      lockedUntil: doc.lockedUntil,
    });
  }

  async toPersistence(user) {
    const serializedProfile = JSON.stringify(user.profile || {});
    const { ciphertext, iv } = await this.encryption.encrypt(serializedProfile);
    return {
      _id: user.id,
      email: user.email.toString(),
      role: user.role.toString(),
      mfaSecret: user.mfaSecret,
      verified: user.verified,
      passwordHistory: user.passwordHistory,
      passwordExpiresAt: user.passwordExpiresAt,
      profileCiphertext: ciphertext,
      profileIv: iv,
      failedLoginAttempts: user.failedLoginAttempts,
      lockedUntil: user.lockedUntil,
    };
  }
}
