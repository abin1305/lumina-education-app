// backend/server.js
import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";

import authRoutes from "./routes/authRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import enrollmentRoutes from "./routes/enrollRoutes.js";
import savedRoutes from "./routes/savedRoutes.js";
import certificateRoutes from "./routes/certificateRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import referralRoutes from "./routes/referralRoutes.js";
import payoutRoutes from "./routes/payoutRoutes.js";
import subscribeRoutes from "./routes/subscribeRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Serve static files from uploads directory
app.use('/uploads', express.static('uploads'));


// MongoDB connection
mongoose.connect(process.env.MONGO_URI, {
  dbName: "lumina",              // 👈 IMPORTANT
})
.then(() => {
  console.log("✅ MongoDB Connected");
  console.log("Connected to database:", mongoose.connection.name);
})
.catch((err) => console.error("❌ MongoDB Error:", err.message));

console.log("MONGO_URI from .env =", process.env.MONGO_URI);


// MongoDB connection
// mongoose
//   .connect(process.env.MONGO_URI)
//   .then(() => console.log("✅ MongoDB Connected"))
//   .catch((err) => console.error("❌ MongoDB Error:", err.message));
//   console.log("MONGO_URI from .env =", process.env.MONGO_URI);

// console.log("Connected to database:", mongoose.connection.name);

// Simple test route
app.get("/", (req, res) => {
  res.send("Lumina Backend API running ✅");
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/saved", savedRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/users", userRoutes);
app.use("/api/referrals", referralRoutes);
app.use("/api/payouts", payoutRoutes);
app.use("/api/subscribe", subscribeRoutes);
app.use("/api/contact", contactRoutes);
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
