export class Role {
  constructor(value) {
    if (value !== "USER" && value !== "ADMIN") {
      throw new Error("Invalid role");
    }
    this.value = value;
  }

  static user() {
    return new Role("USER");
  }

  static admin() {
    return new Role("ADMIN");
  }

  static from(value) {
    return new Role(value);
  }

  isAdmin() {
    return this.value === "ADMIN";
  }

  toString() {
    return this.value;
  }
}
