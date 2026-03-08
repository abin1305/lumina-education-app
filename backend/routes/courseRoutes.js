import express from "express";
import multer from "multer";
import path from "path";
import mongoose from "mongoose";
import Course from "../models/Course.js";

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// File upload route
router.post("/upload", upload.fields([
  { name: 'video', maxCount: 1 },
  { name: 'pdf', maxCount: 1 },
  { name: 'thumbnail', maxCount: 1 }
]), (req, res) => {
  try {
    const files = req.files;
    const fileUrls = {};

    if (files.video) {
      fileUrls.videoUrl = `/uploads/${files.video[0].filename}`;
    }
    if (files.pdf) {
      fileUrls.pdfUrl = `/uploads/${files.pdf[0].filename}`;
    }
    if (files.thumbnail) {
      fileUrls.thumbnailUrl = `/uploads/${files.thumbnail[0].filename}`;
    }

    res.json({ success: true, ...fileUrls });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET all courses
router.get("/", async (req, res) => {
  const courses = await Course.find();
  res.json(courses);
});

// ADD a new course
router.post("/", async (req, res) => {
  try {
    const course = await Course.create(req.body);
    res.json(course);
  } catch (err) {
    res.json({ error: err.message });
  }
});

// UPDATE course
router.put("/:id", async (req, res) => {
  try {
    const updated = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.json({ error: err.message });
  }
});
// GET course by ID
router.get("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    if (!id || id === 'undefined' || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid course ID" });
    }
    const course = await Course.findById(id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// DELETE course
router.delete("/:id", async (req, res) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    res.json({ message: "Course deleted" });
  } catch (err) {
    res.json({ error: err.message });
  }
});

router.post("/enroll/:courseId", async (req, res) => {
  try {
    const { userId } = req.body;

    const enrollment = await Enrollment.create({
      userId,
      courseId: req.params.courseId,
      progress: 0,
      completed: false
    });

    res.json({
      success: true,
      enrollment
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/add-section/:courseId", async (req, res) => {
  try {
    const { title, duration, lessons } = req.body;

    const course = await Course.findById(req.params.courseId);

    course.modules.push({
      title,
      duration,
      lessons: lessons || [],
    });

    await course.save();

    res.json(course.modules);
  } catch (err) {
    res.status(500).json(err);
  }
});

/* ADD SESSION (LESSON) */
router.post("/add-session/:courseId/:moduleIndex", async (req, res) => {
  try {
    const { title, duration, videoUrl, pdfUrl, type } = req.body;

    const course = await Course.findById(req.params.courseId);

    course.modules[req.params.moduleIndex].lessons.push({
      lessonId: Date.now().toString(),
      title,
      duration,
      videoUrl,
      pdfUrl,
      type: type || 'session',
    });

    await course.save();

    res.json(course.modules);
  } catch (err) {
    res.status(500).json(err);
  }
});

/* GET COURSE CONTENT */
router.get("/content/:courseId", async (req, res) => {
  const course = await Course.findById(req.params.courseId);
  res.json(course.modules);
});


export default router;
