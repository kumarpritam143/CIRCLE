
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/database.js";
import authRoutes from "./routes/auth.routes.js";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);

// Health Check API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CIRCLE API is running!",
    timestamp: new Date().toISOString(),
  });
});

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

startServer();
