import test from "node:test";
import assert from "node:assert/strict";
import { GetPublicPackagesUseCase } from "../src/application/use-cases/GetPublicPackages.js";
import { Package } from "../src/domain/entities/Package.js";

test("GetPublicPackages returns safe public fields", async () => {
  const repo = {
    async listAll() {
      return [
        new Package({
          id: "pkg-1",
          name: "Annapurna Dawn Loop",
          durationDays: 10,
          difficulty: "Moderate",
          startingPrice: 250,
          shortDescription: "Alpine sunrise ridges with community teahouses.",
          heroImageUrl: "https://example.com/hero.jpg",
        }),
      ];
    },
  };

  const useCase = new GetPublicPackagesUseCase(repo);
  const result = await useCase.execute();

  assert.equal(result.length, 1);
  assert.deepEqual(result[0], {
    id: "pkg-1",
    name: "Annapurna Dawn Loop",
    durationDays: 10,
    difficulty: "Moderate",
    startingPrice: 250,
    shortDescription: "Alpine sunrise ridges with community teahouses.",
    heroImageUrl: "https://example.com/hero.jpg",
  });
});
