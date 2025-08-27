import "reflect-metadata"; // Must be first
import dotenv from "dotenv";
import app from "./app";
import { Database } from "./config/database";

dotenv.config();

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/manufacturing";

(async () => {
  try {
    // Connect DB
    const db = Database.getInstance();
    await db.connect(MONGO_URI);

    // Start server
    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
})();
