export class Booking {
  constructor(params) {
    this.id = params.id;
    this.userId = params.userId;
    this.itineraryId = params.itineraryId;
    this.people = params.people;
    this.calculatedTotal = params.calculatedTotal ?? params.totalPrice;
    this.totalPrice = this.calculatedTotal;
    this.status = params.status ?? "PENDING_MFA";
    this.createdAt = params.createdAt ?? Date.now();
  }
}
