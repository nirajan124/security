export class PriceRule {
  constructor(basePrice, tiers = []) {
    if (basePrice <= 0) throw new Error("Base price must be positive");
    this.basePrice = basePrice;
    this.tiers = tiers;
  }

  calculate(groupSize) {
    if (groupSize <= 0) throw new Error("Group size must be positive");
    const tier = this.tiers.find((t) => groupSize >= t.minPeople && groupSize <= t.maxPeople);
    if (tier) {
      return tier.pricePerPerson * groupSize;
    }
    return this.basePrice * groupSize;
  }
}
