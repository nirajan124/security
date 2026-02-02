export class GetPublicPackagesUseCase {
  constructor(packages) {
    this.packages = packages;
  }

  async execute() {
    const list = await this.packages.listAll();
    return list.map((pkg) => ({
      id: pkg.id,
      name: pkg.name,
      durationDays: pkg.durationDays,
      difficulty: pkg.difficulty.toString(),
      startingPrice: pkg.startingPrice.toNumber(),
      shortDescription: pkg.shortDescription,
      heroImageUrl: pkg.heroImageUrl,
    }));
  }
}
