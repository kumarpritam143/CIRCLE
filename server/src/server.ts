
import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/database.js";
import apiRoutes from "./routes/api.routes.js";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Health Check API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CIRCLE API is running!",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api", apiRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`CIRCLE server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start CIRCLE server:", error);
    process.exit(1);
  }
};

void startServer();

export default app;
