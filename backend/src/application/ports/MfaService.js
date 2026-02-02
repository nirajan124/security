export class MfaService {
  async generateSecret(_label) {
    throw new Error("Not implemented");
  }
  async verify(_token, _secret) {
    throw new Error("Not implemented");
  }
}
