import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  avatar: { type: String, default: "https://i.pravatar.cc/150" },
  password: { type: String, required: true },
   phone: { type: String, default: "" },
  district: { type: String, default: "" },
  institution: { type: String, default: "" },
  role: { type: String, default: "user" }, // "user" or "admin"
  completedCourses: [{
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
    completedAt: { type: Date, default: Date.now },
    certificateGenerated: { type: Boolean, default: false }
    
  }]
});

export default mongoose.model("User", userSchema);
