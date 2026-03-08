import mongoose from "mongoose";

const quizResultSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    lessonId: { type: String, required: true },
    quizData: {
      question: String,
      options: [String],
      correctAnswer: String,
      marks: String
    },
    userAnswer: { type: String, required: true },
    isCorrect: { type: Boolean, required: true },
    marksObtained: { type: Number, default: 0 },
    attemptedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export default mongoose.model("QuizResult", quizResultSchema);