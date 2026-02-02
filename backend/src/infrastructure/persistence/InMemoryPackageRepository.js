export class InMemoryPackageRepository {
  constructor() {
    this.packages = new Map();
  }

  async save(pkg) {
    this.packages.set(pkg.id, pkg);
  }

  async findById(id) {
    return this.packages.get(id);
  }

  async listAll() {
    return Array.from(this.packages.values());
  }
}
