export class InMemoryBlogRepository {
  constructor() {
    this.blogs = new Map();
  }

  async list() {
    return Array.from(this.blogs.values());
  }

  async findById(id) {
    return this.blogs.get(id);
  }

  async save(blog) {
    this.blogs.set(blog.id, blog);
  }

  async update(blog) {
    this.blogs.set(blog.id, blog);
  }

  async delete(id) {
    this.blogs.delete(id);
  }
}
