import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import incidentRoutes from "./routes/incidentRoutes.js";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://deskline-darshan.netlify.app/register",
    ],
  })
);
app.use(express.json());

app.get("/", (req, res) => {
  res.send("DESKLINE API is running");
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "DESKLINE server is healthy"
  });
});


const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});

const startServer = async () => {
  await connectDB();

  app.use("/api/auth", authRoutes);
  app.use("/api/incidents", incidentRoutes);

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();