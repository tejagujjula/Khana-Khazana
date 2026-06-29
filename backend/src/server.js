import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { config } from "./config/index.js";

async function start() {
  await connectDB();

  app.listen(config.port, () => {
    console.log(`Server listening on port ${config.port}`);
  });
}

start().catch((err) => {
  console.error("Server failed to start:", err.message);
  process.exit(1);
});
