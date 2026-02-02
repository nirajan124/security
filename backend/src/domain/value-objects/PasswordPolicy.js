export class PasswordPolicy {
  constructor(config) {
    this.config = config;
  }

  validate(password) {
    const { minLength, requireUpper, requireLower, requireDigit, requireSymbol } = this.config;
    if (password.length < minLength) throw new Error("Password too short");
    if (requireUpper && !/[A-Z]/.test(password)) throw new Error("Password needs uppercase");
    if (requireLower && !/[a-z]/.test(password)) throw new Error("Password needs lowercase");
    if (requireDigit && !/[0-9]/.test(password)) throw new Error("Password needs digit");
    const symbolRegex = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?]/;
    if (requireSymbol && !symbolRegex.test(password)) {
      throw new Error("Password needs symbol");
    }
  }

  expiresInMs() {
    return this.config.expiresInDays * 24 * 60 * 60 * 1000;
  }

  historyCount() {
    return this.config.history;
  }
}
