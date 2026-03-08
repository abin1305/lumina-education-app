import express from "express";
import SavedCourse from "../models/SavedCourse.js";
import Course from "../models/Course.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

// Toggle save
router.post("/:courseId", auth, async (req, res) => {
  const { courseId } = req.params;
  const userId = req.user.id;

  const existing = await SavedCourse.findOne({ userId, courseId });
  if (existing) {
    await SavedCourse.deleteOne({ _id: existing._id });
    return res.json({ saved: false });
  } else {
    await SavedCourse.create({ userId, courseId });
    return res.json({ saved: true });
  }
});

// Get all saved courses for user
router.get("/", auth, async (req, res) => {
  const userId = req.user.id;

  const saved = await SavedCourse.find({ userId }).lean();
  const courseIds = saved.map((s) => s.courseId);

  const courses = await Course.find({ _id: { $in: courseIds } });

  res.json(courses);
});

export default router;
