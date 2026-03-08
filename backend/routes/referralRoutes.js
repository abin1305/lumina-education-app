import express from "express";
import Referral from "../models/Referral.js";

const router = express.Router();

// GET all referrals
router.get("/", async (req, res) => {
  try {
    const referrals = await Referral.find();
    res.json(referrals);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET referral by ID
router.get("/:id", async (req, res) => {
  try {
    const referral = await Referral.findById(req.params.id);
    if (!referral) return res.status(404).json({ message: "Referral not found" });
    res.json(referral);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CREATE referral
router.post("/", async (req, res) => {
  try {
    const referral = await Referral.create(req.body);
    res.json(referral);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE referral
router.put("/:id", async (req, res) => {
  try {
    const updated = await Referral.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: "Referral not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE referral
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Referral.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Referral not found" });
    res.json({ message: "Referral deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// VALIDATE referral code
router.post("/validate", async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ message: "Code is required" });

    const referral = await Referral.findOne({ code: code.trim() });
    if (!referral) return res.status(404).json({ message: "Invalid coupon code" });

    if (referral.status !== "Active") return res.status(400).json({ message: "Coupon is not active" });

    if (new Date(referral.expiryDate) < new Date()) return res.status(400).json({ message: "Coupon has expired" });

    if (referral.usedCount >= referral.usageLimit) return res.status(400).json({ message: "Coupon usage limit reached" });

    res.json({
      status: referral.status,
      discountPercentage: referral.discountPercentage,
      expiryDate: referral.expiryDate
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;