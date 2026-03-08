import express from "express";
import User from "../models/User.js";
import Completion from "../models/Completion.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const router = express.Router();

// Middleware to check token
const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "No token" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.id;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
};
router.get("/", async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: "admin" } }).select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --------------------------------------------------
// GET ADMINS
// --------------------------------------------------
router.get("/admins", async (req, res) => {
  try {
    const admins = await User.find({ role: "admin" }).select("-password");
    res.json(admins);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --------------------------------------------------
// GET USER PROFILE
// --------------------------------------------------
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --------------------------------------------------
// UPDATE PROFILE
// --------------------------------------------------
router.put("/update", auth, async (req, res) => {
  try {
    const { name, phone, district, institution, email, newPassword } = req.body;

    const updateData = { name, phone, district, institution, email };
    
    // Remove undefined fields to prevent overwriting with null/undefined
    Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

    // Handle password change
    if (newPassword) {
      updateData.password = await bcrypt.hash(newPassword, 10);
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user,
      updateData,
      { new: true }
    ).select("-password");

    res.json({ message: "Profile updated", user: updatedUser });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --------------------------------------------------
// UPDATE PROFILE PHOTO (BASE64)
// --------------------------------------------------
router.put("/avatar", auth, async (req, res) => {
  try {
    const { avatar } = req.body;

    if (!avatar) return res.status(400).json({ error: "No avatar provided" });

    const updatedUser = await User.findByIdAndUpdate(
      req.user,
      { avatar },
      { new: true }
    ).select("-password");

    res.json({ message: "Avatar updated", user: updatedUser });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --------------------------------------------------
// UPDATE USER BY ID (Admin only)
// --------------------------------------------------
router.put("/:id", auth, async (req, res) => {
  try {
    const { name, email, password, role, status } = req.body;

    const updateData = { name, email, role, status };

    // Remove undefined fields
    Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

    // Handle password change
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ message: "User updated successfully", user: updatedUser });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --------------------------------------------------
// DELETE USER
// --------------------------------------------------
router.delete("/:id", auth, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ message: "User deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --------------------------------------------------
// GET USER COMPLETIONS
// --------------------------------------------------
router.get("/completions", auth, async (req, res) => {
  try {
    const completions = await Completion.find({ userId: req.user }).populate('courseId');
    res.json(completions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
