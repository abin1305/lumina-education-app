import mongoose from "mongoose";

const completionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    courseDetails: {
      title: String,
      instructor: String,
      category: String,
      description: String,
      tags: [String],
      thumbnail: String,
      duration: String,
      modules: [{
        title: String,
        duration: String,
        lessons: [{
          lessonId: String,
          title: String,
          duration: String,
          type: String
        }]
      }],
      price: Number,
      isFree: Boolean
    },
    userDetails: {
      name: String,
      email: String
    },
    completedAt: { type: Date, default: Date.now },
    certificateGenerated: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model("Completion", completionSchema);