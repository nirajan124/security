export class ContactMessage {
  constructor(params) {
    this.id = params.id;
    this.name = params.name;
    this.email = params.email;
    this.message = params.message;
    this.createdAt = params.createdAt ?? Date.now();
    this.ip = params.ip;
    this.userAgent = params.userAgent;
  }
}
