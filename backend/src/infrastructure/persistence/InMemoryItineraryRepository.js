import { Itinerary } from "../../domain/entities/Itinerary.js";

export class InMemoryItineraryRepository {
  constructor() {
    this.items = new Map();
  }

  async list() {
    return Array.from(this.items.values());
  }

  async findById(id) {
    return this.items.get(id);
  }

  async save(itinerary) {
    // Accept domain Itinerary instances or plain objects; wrap plain objects if needed.
    const item = itinerary instanceof Itinerary ? itinerary : new Itinerary(itinerary);
    this.items.set(item.id, item);
  }

  async update(itinerary) {
    const item = itinerary instanceof Itinerary ? itinerary : new Itinerary(itinerary);
    this.items.set(item.id, item);
  }

  async delete(id) {
    this.items.delete(id);
  }
}
