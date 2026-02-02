export class PasswordHasher {
  async hash(_password) {
    throw new Error("Not implemented");
  }
  async verify(_hash, _password) {
    throw new Error("Not implemented");
  }
}
