import { nanoid } from "nanoid";

export class InMemorySessionStore {
  constructor() {
    this.sessions = new Map();
  }

  async create(session) {
    const id = nanoid();
    this.sessions.set(id, session);
    return id;
  }

  async get(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) return undefined;
    if (Date.now() > session.expiresAt) {
      this.sessions.delete(sessionId);
      return undefined;
    }
    return session;
  }

  async renew(sessionId, update) {
    const existing = await this.get(sessionId);
    if (!existing) return;
    const next = { ...existing, ...update, lastActivity: Date.now() };
    this.sessions.set(sessionId, next);
  }

  async destroy(sessionId) {
    this.sessions.delete(sessionId);
  }

  async rotate(sessionId, data) {
    await this.destroy(sessionId);
    return this.create(data);
  }
}
