import { Difficulty } from "../value-objects/Difficulty.js";
import { Price } from "../value-objects/Price.js";

export class Package {
  constructor(params) {
    this.id = params.id;
    this.name = params.name;
    this.durationDays = params.durationDays;
    this.difficulty = params.difficulty instanceof Difficulty ? params.difficulty : Difficulty.from(params.difficulty);
    this.startingPrice = params.startingPrice instanceof Price ? params.startingPrice : Price.from(params.startingPrice);
    this.shortDescription = params.shortDescription;
    this.heroImageUrl = params.heroImageUrl;
  }
}
