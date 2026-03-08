import mongoose from "mongoose";

const referralSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  discountPercentage: { type: Number, required: true },
  usageLimit: { type: Number, required: true },
  expiryDate: { type: Date, required: true },
  status: { type: String, default: "Active" },
  usedCount: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model("Referral", referralSchema);