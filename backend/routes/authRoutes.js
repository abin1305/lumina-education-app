import express from "express";
import bcrypt from "bcrypt";

import jwt from "jsonwebtoken";
import User from "../models/User.js";
import authMiddleware from "../middleware/authMiddleware.js";
const router = express.Router();

// Register
// Register
router.post("/register", async (req, res) => {
  try {
    console.log("REGISTER HIT:", req.body);


    // Extract values properly
    const { name, email, password, role } = req.body;

    // Check if exists
    const exist = await User.findOne({ email });
    if (exist) {
      console.log("User already exists:", email);
      return res.json({ error: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || "user", // Default to "user" if not provided
    });

    console.log("USER CREATED:", user);

    res.json({ message: "User registered", user });
  } catch (err) {
    console.error("REGISTER ERROR:", err);
    res.json({ error: err.message });
  }
});


// Login
// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log("LOGIN REQUEST:", email, password);

    const user = await User.findOne({ email });
    if (!user) {
      console.log("USER NOT FOUND");
      return res.json({ error: "Invalid email" });
    }

    console.log("USER FOUND IN DB:", user);

    const match = await bcrypt.compare(password, user.password);
    console.log("PASSWORD MATCH RESULT:", match);

    if (!match) {
      return res.json({ error: "Invalid password" });
    }

    // Create token
    const token = jwt.sign(
      { id: user._id, role: user.role || "user" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Return BOTH token + user object
    return res.json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar || "https://i.pravatar.cc/150",
        role: user.role || "user"
      }
    });

  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.json({ error: err.message });
  }
});


router.get("/check-admin", async (req, res) => {
  const admin = await User.findOne({ email: "admin@gmail.com" });
  res.json(admin || "NOT FOUND");
});

router.get("/me", async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.json({ error: "No token" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");

    if (!user) return res.json({ error: "User not found" });

    return res.json({ user });  // <-- IMPORTANT!
  } catch (err) {
    res.json({ error: err.message });
  }
});

router.put("/update", authMiddleware, async (req, res) => {
  const { name, avatar } = req.body;

  const updated = await User.findByIdAndUpdate(
    req.user.id,
    { name, avatar },
    { new: true }
  );

  res.json(updated);
});
router.put("/change-password", authMiddleware, async (req, res) => {
  const { password } = req.body;

  const hashed = await bcrypt.hash(password, 10);

  await User.findByIdAndUpdate(req.user.id, { password: hashed });

  res.json({ message: "Password updated" });
});
router.delete("/delete", authMiddleware, async (req, res) => {
  await User.findByIdAndDelete(req.user.id);
  res.json({ message: "Account deleted" });
});

export default router;