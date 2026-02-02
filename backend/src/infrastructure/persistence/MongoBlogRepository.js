import mongoose from "mongoose";
import { Blog } from "../../domain/entities/Blog.js";

const BlogSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    title: String,
    body: String,
    author: String,
    createdAt: Number,
    updatedAt: Number,
    image: String,
  },
  { timestamps: false },
);

const BlogModel = mongoose.models.Blog || mongoose.model("Blog", BlogSchema);

export class MongoBlogRepository {
  async list() {
    const docs = await BlogModel.find({}).lean();
    return docs.map((d) => this.toDomain(d));
  }

  async findById(id) {
    const doc = await BlogModel.findById(id).lean();
    return doc ? this.toDomain(doc) : undefined;
  }

  async save(blog) {
    await BlogModel.findByIdAndUpdate(blog.id, this.toPersistence(blog), { upsert: true, new: true, setDefaultsOnInsert: true });
  }

  async update(blog) {
    await BlogModel.findByIdAndUpdate(blog.id, this.toPersistence(blog), { upsert: true });
  }

  async delete(id) {
    await BlogModel.findByIdAndDelete(id);
  }

  toDomain(doc) {
    return new Blog({
      id: doc._id,
      title: doc.title,
      body: doc.body,
      author: doc.author,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
      image: doc.image,
    });
  }

  toPersistence(blog) {
    return {
      _id: blog.id,
      title: blog.title,
      body: blog.body,
      author: blog.author,
      createdAt: blog.createdAt,
      updatedAt: blog.updatedAt,
      image: blog.image,
    };
  }
}
