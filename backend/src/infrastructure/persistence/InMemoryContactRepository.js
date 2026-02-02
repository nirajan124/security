export class InMemoryContactRepository {
  constructor() {
    this.messages = new Map();
  }

  async save(message) {
    this.messages.set(message.id, message);
  }

  async listAll() {
    return Array.from(this.messages.values());
  }
}
