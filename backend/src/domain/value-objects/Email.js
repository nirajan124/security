export class Email {
  constructor(value) {
    this.value = value.toLowerCase();
  }

  static create(raw) {
    const normalized = raw.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalized)) {
      throw new Error("Invalid email format");
    }
    return new Email(normalized);
  }

  equals(other) {
    return this.value === other.value;
  }

  toString() {
    return this.value;
  }
}
