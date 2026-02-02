import { User } from "../../domain/entities/User.js";
import { Email } from "../../domain/value-objects/Email.js";
import { Role } from "../../domain/value-objects/Role.js";

export class InMemoryUserRepository {
  constructor(encryption) {
    this.users = new Map();
    this.encryption = encryption;
  }

  async findByEmail(email) {
    for (const record of this.users.values()) {
      const candidate = await this.toDomain(record);
      if (candidate.email.equals(email)) return candidate;
    }
    return undefined;
  }

  async findById(id) {
    const record = this.users.get(id);
    return record ? await this.toDomain(record) : undefined;
  }

  async save(user) {
    const record = await this.toPersistence(user);
    this.users.set(user.id, record);
  }

  async update(user) {
    const record = await this.toPersistence(user);
    this.users.set(user.id, record);
  }

  async list() {
    const records = Array.from(this.users.values());
    const users = [];
    for (const record of records) {
      users.push(await this.toDomain(record));
    }
    return users;
  }

  async toPersistence(user) {
    const serializedProfile = JSON.stringify(user.profile || {});
    const { ciphertext, iv } = await this.encryption.encrypt(serializedProfile);
    return {
      id: user.id,
      email: user.email.toString(),
      role: user.role.toString(),
      mfaSecret: user.mfaSecret,
      verified: user.verified,
      passwordHistory: user.passwordHistory,
      passwordExpiresAt: user.passwordExpiresAt,
      failedLoginAttempts: user.failedLoginAttempts,
      lockedUntil: user.lockedUntil,
      profileCiphertext: ciphertext,
      profileIv: iv,
    };
  }

  async toDomain(record) {
    let profile = {};
    if (record.profileCiphertext && record.profileIv) {
      try {
        profile = JSON.parse(await this.encryption.decrypt(record.profileCiphertext, record.profileIv));
      } catch {
        profile = {};
      }
    }
    return new User({
      id: record.id,
      email: Email.create(record.email),
      role: Role.from(record.role),
      mfaSecret: record.mfaSecret,
      verified: record.verified,
      passwordHistory: record.passwordHistory,
      passwordExpiresAt: record.passwordExpiresAt,
      profile,
      failedLoginAttempts: record.failedLoginAttempts,
      lockedUntil: record.lockedUntil,
    });
  }
}
