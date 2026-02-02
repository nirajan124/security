export class Itinerary {
  constructor(params) {
    this.id = params.id;
    this.title = params.title;
    this.summary = params.summary;
    this.season = params.season;
    this.difficulty = params.difficulty;
    this.durationDays = params.durationDays;
    this.priceRule = params.priceRule;
    this.days = params.days;
    this.image = params.image;
    this.gallery = params.gallery || [];
  }
}
