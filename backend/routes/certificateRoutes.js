import express from "express";
import Enrollment from "../models/Enrollment.js";
import Course from "../models/Course.js";
import User from "../models/User.js";
import { auth } from "../middleware/auth.js";
import { collectMotionValues } from "framer-motion";

const router = express.Router();

// Return certificate info (front-end will render)
router.get("/:courseId", auth, async (req, res) => {
  const { courseId } = req.params;
  const userId = req.user.id;

  const enrollment = await Enrollment.findOne({ userId, courseId });
  if (!enrollment) {
    return res
      .status(400)
      .json({ message: "Not enrolled in this course" });
  }

  const course = await Course.findById(courseId);
  const user = await User.findById(userId);

  const cert = {
    courseName: course.title,
    studentName: user.name,
    completionDate: enrollment.completedAt || enrollment.updatedAt,
    collegeName: user.institution || "N/A",
    instructor: course.instructor
  };

  res.json(cert);
});

export default router;
