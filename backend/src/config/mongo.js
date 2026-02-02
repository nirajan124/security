import mongoose from "mongoose";

export async function connectMongo(uri) {
  if (!uri) throw new Error("MONGO_URI is required for MongoDB connection");
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri, {
    dbName: process.env.MONGO_DB || "tour_explor",
  });
  return mongoose.connection;
}
