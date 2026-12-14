import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import taskRoutes from "./routes/taskRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

dotenv.config(); // loads values from the .env file

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 5000; // hosting platforms (Render/Railway) provide their own PORT

app.set("json spaces", 2); // pretty-printed JSON is easier to read in Postman and browsers
app.use(express.json()); // lets Express read JSON request bodies

// Health check. Browsers get a beautiful status page, Postman/code get JSON.
app.get("/", (req, res) => {
  if (req.accepts(["json", "html"]) === "html") {
    return res.sendFile(path.join(__dirname, "public", "index.html"));
  }
  const dbStates = ["disconnected", "connected", "connecting", "disconnecting"];
  res.status(200).json({
    success: true,
    message: "TaskFlow API is running 🚀",
    version: "1.0.0",
    database: dbStates[mongoose.connection.readyState],
    uptimeSeconds: Math.round(process.uptime()),
    endpoints: "/api/tasks",
  });
});

app.use("/api/tasks", taskRoutes);

// These two must be LAST: first the "route not found" handler, then the error handler
app.use(notFound);
app.use(errorHandler);

// Connect to the database first, then start listening for requests
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log("──────────────────────────────────────────");
    console.log("  🗂️  TaskFlow – Task Management API");
    console.log(`  🚀 Server running on port ${PORT}`);
    console.log(`  🌍 Mode: ${process.env.NODE_ENV || "development"}`);
    console.log(`  🔗 http://localhost:${PORT}`);
    console.log("──────────────────────────────────────────");
  });
};

startServer();
