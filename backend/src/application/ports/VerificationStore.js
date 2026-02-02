export class VerificationStore {
  async issueVerification(_userId) {
    throw new Error("Not implemented");
  }
  async consumeVerification(_userId, _token) {
    throw new Error("Not implemented");
  }
  async issuePasswordReset(_email) {
    throw new Error("Not implemented");
  }
  async consumePasswordReset(_email, _token) {
    throw new Error("Not implemented");
  }
}
