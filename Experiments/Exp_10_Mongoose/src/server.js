require("dotenv").config();
const app = require("./app");
const { connectDB, disconnectDB } = require("./config/db");

const PORT = Number(process.env.PORT) || 3010;

async function start() {
  await connectDB(process.env.MONGO_URI);
  const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  const shutdown = (signal) => {
    console.log(`\nReceived ${signal}. Shutting down...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

if (require.main === module) {
  start().catch((error) => {
    console.error("Failed to start server:", error);
    process.exit(1);
  });
}
