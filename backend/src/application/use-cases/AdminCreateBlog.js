import { nanoid } from "nanoid";
import { Blog } from "../../domain/entities/Blog.js";

export class AdminCreateBlogUseCase {
  constructor(blogs, audit, users) {
    this.blogs = blogs;
    this.audit = audit;
    this.users = users;
  }

  async execute(input, context) {
    const admin = await this.users.findById(input.adminId);
    if (!admin || !admin.role.isAdmin()) {
      await this.audit.log({
        userId: admin?.id,
        role: admin?.role?.toString(),
        action: "ACCESS_DENIED",
        ip: context.ip,
        userAgent: context.userAgent,
        metadata: { resource: "Blog", operation: "CREATE" },
      });
      throw new Error("Unauthorized");
    }
    const blog = new Blog({
      id: nanoid(),
      title: input.title,
      body: input.body,
      author: admin.email.toString(),
    });
    await this.blogs.save(blog);
    await this.audit.log({
      userId: admin.id,
      role: admin.role.toString(),
      action: "ADMIN_CREATE_BLOG",
      ip: context.ip,
      userAgent: context.userAgent,
      metadata: { blogId: blog.id },
    });
    return blog;
  }
}
