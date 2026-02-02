export class Blog {
  constructor(params) {
    this.id = params.id;
    this.title = params.title;
    this.body = params.body;
    this.author = params.author;
    this.createdAt = params.createdAt ?? Date.now();
    this.updatedAt = params.updatedAt ?? Date.now();
    this.image = params.image;
  }
}
