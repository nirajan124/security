export class Price {
  constructor(amount) {
    this.amount = amount;
  }

  static from(value) {
    const amount = Number(value);
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error("Invalid price");
    }
    return new Price(amount);
  }

  toNumber() {
    return this.amount;
  }
}
