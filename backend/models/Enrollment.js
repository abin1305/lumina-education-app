import mongoose from "mongoose";

const enrollmentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
    progress: { type: Number, default: 0 },
    completedLessonIds: [String],
    enrolledAt: { type: Date, default: Date.now },
    completedAt: Date
  },
  { timestamps: true }
);

export default mongoose.model("Enrollment", enrollmentSchema);
