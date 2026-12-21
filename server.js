import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import cors from "cors";
import mongoose from "mongoose";

import { connectDB } from "./backend/config/db.js";
import { User } from "./backend/models/User.js";
import apiRoutes from "./backend/routes/index.js";
import { notFound, errorHandler } from "./backend/middleware/errorHandler.js";

dotenv.config();

const { NODE_ENV, PORT = 5000, ADMIN_USERNAME = "admin", ADMIN_PASSWORD } = process.env;
const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use("/api", apiRoutes);
app.use("/api", notFound); // unknown /api paths -> JSON 404

// Serve the built frontend in production
if (NODE_ENV === "production") {
  const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), "frontend", "dist");
  app.use(express.static(dist));
  app.get(/.*/, (req, res) => res.sendFile(path.join(dist, "index.html")));
}

app.use(errorHandler);

// Create the default admin on first run
const seedAdmin = async () => {
  try {
    if (await User.exists({ username: ADMIN_USERNAME })) return;
    if (!ADMIN_PASSWORD) console.warn("⚠️  ADMIN_PASSWORD not set — using insecure default 'admin123'");
    await User.create({ username: ADMIN_USERNAME, password: ADMIN_PASSWORD || "admin123" });
    console.log(`✅ Default admin created: '${ADMIN_USERNAME}'`);
  } catch (err) {
    if (err.name !== "MongoServerClosedError") console.error("❌ Seeding error:", err);
  }
};

if (NODE_ENV !== "test") {
  connectDB();
  mongoose.connection.once("open", seedAdmin);
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

export default app;
