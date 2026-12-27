import { createApp } from "./app.js";
import { connectDB, disconnectDB } from "./config/db.js";
import { assertServerSecrets, env } from "./config/env.js";

async function start() {
  assertServerSecrets();
  await connectDB();
  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`Express API running at http://localhost:${env.port}/api/v1`);
  });

  const shutdown = async (signal) => {
    console.log(`${signal} received, shutting down gracefully...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
