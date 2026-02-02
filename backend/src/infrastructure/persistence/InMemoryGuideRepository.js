export class InMemoryGuideRepository {
  constructor() {
    this.guides = new Map();
  }

  async list() {
    return Array.from(this.guides.values());
  }

  async findById(id) {
    return this.guides.get(id);
  }

  async save(guide) {
    this.guides.set(guide.id, guide);
  }

  async update(guide) {
    this.guides.set(guide.id, guide);
  }

  async delete(id) {
    this.guides.delete(id);
  }
}
