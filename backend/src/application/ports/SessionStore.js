export class SessionStore {
  async create(_session) {
    throw new Error("Not implemented");
  }
  async get(_sessionId) {
    throw new Error("Not implemented");
  }
  async renew(_sessionId, _update) {
    throw new Error("Not implemented");
  }
  async destroy(_sessionId) {
    throw new Error("Not implemented");
  }
  async rotate(_sessionId, _data) {
    throw new Error("Not implemented");
  }
}
