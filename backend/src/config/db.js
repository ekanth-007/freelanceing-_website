import dns from "node:dns";
import mongoose from "mongoose";
import { env } from "./env.js";

export async function connectDB(uri = env.mongodbUri) {
  mongoose.set("strictQuery", true);
  // If the URI omits a database path (e.g. ...mongodb.net/), default to eknath_freelance instead of MongoDB's empty "test" DB.
  const hasExplicitDb = /^mongodb(?:\+srv)?:\/\/[^/]+\/[^?]+/i.test(String(uri || ""));
  const options = hasExplicitDb ? {} : { dbName: process.env.MONGODB_DB_NAME || "eknath_freelance" };
  try {
    await mongoose.connect(uri, options);
  } catch (err) {
    // Some Windows ISP/local DNS resolvers refuse mongodb+srv SRV lookups; retry once with public DNS locally.
    const isSrvDnsError =
      !process.env.VERCEL &&
      typeof uri === "string" &&
      uri.startsWith("mongodb+srv://") &&
      (err?.syscall === "querySrv" || err?.code === "ECONNREFUSED");
    if (!isSrvDnsError) throw err;
    console.warn("Default DNS refused mongodb+srv lookup; retrying with public DNS (8.8.8.8, 1.1.1.1)...");
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
    await mongoose.connect(uri, options);
  }
  console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
