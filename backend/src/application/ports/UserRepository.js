// Interface-like contract for user persistence adapters.
export class UserRepository {
  async findByEmail(_email) {
    throw new Error("Not implemented");
  }
  async findById(_id) {
    throw new Error("Not implemented");
  }
  async save(_user) {
    throw new Error("Not implemented");
  }
  async update(_user) {
    throw new Error("Not implemented");
  }
  async list() {
    throw new Error("Not implemented");
  }
}
