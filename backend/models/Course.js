import mongoose from "mongoose";

const lessonSchema = new mongoose.Schema({
  lessonId: String,
  title: String,
  duration: String,
  videoUrl: String,
  pdfUrl: String,
  quizData: Object,
  type: { type: String, enum: ['session', 'quiz'], default: 'session' },
});

const moduleSchema = new mongoose.Schema({
  title: String,
  duration: String,
  lessons: [lessonSchema],
});

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  instructor: { type: String, required: true },
  category: { type: String, required: true },

  description: { type: String },
  tags: [{ type: String }],

  thumbnail: { type: String },
  introVideo: { type: String },
  
  duration: { type: String },
  pdfResources: [{ type: String }],

  modules: [moduleSchema],

  isFree: { type: Boolean, default: true },
  price: { type: Number, default: 0 },

  status: { type: String, default: "published" },
}, { timestamps: true });

export default mongoose.model("Course", courseSchema);
