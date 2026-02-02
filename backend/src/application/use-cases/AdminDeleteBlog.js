export class AdminDeleteBlogUseCase {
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
        metadata: { resource: "Blog", operation: "DELETE" },
      });
      throw new Error("Unauthorized");
    }
    const existing = await this.blogs.findById(input.blogId);
    if (!existing) throw new Error("Not found");
    await this.blogs.delete(input.blogId);
    await this.audit.log({
      userId: admin.id,
      role: admin.role.toString(),
      action: "ADMIN_DELETE_BLOG",
      ip: context.ip,
      userAgent: context.userAgent,
      metadata: { blogId: input.blogId },
    });
  }
}
