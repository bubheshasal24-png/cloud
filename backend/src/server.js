
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const fileRoutes = require("./routes/fileRoutes");

const app = express();

// Frontend CORS configuration
const allowedOrigins = (
  process.env.FRONTEND_ORIGIN || "http://localhost:5173"
).split(",").map(origin => origin.trim());

app.use(cors({
  origin: allowedOrigins
}));

app.use(express.json());

// API routes
app.use("/api/files", fileRoutes);

// Health check
app.get("/", (req, res) => {
  res.send("CloudVault S3 Backend is running successfully!");
});

// Server configuration
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`CloudVault server running on port ${PORT}`);
});
