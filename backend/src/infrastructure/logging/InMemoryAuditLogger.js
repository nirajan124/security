import { AuditLog } from "../../domain/entities/AuditLog.js";
import { nanoid } from "nanoid";

export class InMemoryAuditLogger {
  constructor() {
    this.entries = [];
  }

  async log(entry) {
    const log = new AuditLog({
      id: nanoid(),
      userId: entry.userId,
      role: entry.role,
      action: entry.action,
      ip: entry.ip,
      userAgent: entry.userAgent,
      metadata: entry.metadata,
    });
    this.entries.push(log);
  }

  async list() {
    return this.entries.map((e) => ({
      id: e.id,
      userId: e.userId,
      role: e.role,
      action: e.action,
      ip: e.ip,
      userAgent: e.userAgent,
      metadata: e.metadata,
      createdAt: e.createdAt,
    }));
  }
}
