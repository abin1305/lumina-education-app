import express from "express";
import Enrollment from "../models/Enrollment.js";
import Course from "../models/Course.js";
import User from "../models/User.js";
import Completion from "../models/Completion.js";
import Referral from "../models/Referral.js";
import jwt from "jsonwebtoken";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// AUTH MIDDLEWARE
// const auth = (req, res, next) => {
//   const token = req.headers.authorization?.split(" ")[1];
//   if (!token) return res.status(401).json({ message: "No token" });

//   try {
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     req.userId = decoded.id;
//     next();
//   } catch (error) {
//     return res.status(401).json({ message: "Invalid or expired token" });
//   }
// };

// --------------------------------------------------
// ENROLL USER (POST)
// --------------------------------------------------
router.post("/enroll/:courseId", authMiddleware, async (req, res) => {
  const { courseId } = req.params;
  const userId = req.user.id;
  const { couponCode } = req.body;

  const existing = await Enrollment.findOne({ userId, courseId });
  if (existing) return res.json(existing);

  // If coupon code provided, increment usedCount
  if (couponCode) {
    const referral = await Referral.findOne({ code: couponCode.trim() });
    if (referral) {
      referral.usedCount += 1;
      await referral.save();
    }
  }

  const enrollment = await Enrollment.create({
    userId,
    courseId,
    progress: 0,
    completedLessonIds: []
  });

  res.json(enrollment);
});
router.get("/course/:courseId", authMiddleware, async (req, res) => {
  const { courseId } = req.params;

  const enrollment = await Enrollment.findOne({
    userId: req.user.id,
    courseId
  });

  if (!enrollment) {
    return res.json({ enrolled: false });
  }

  res.json({
    enrolled: true,
    enrollment
  });
});

// --------------------------------------------------
// GET MY ENROLLMENTS
// --------------------------------------------------
router.get("/me", authMiddleware, async (req, res) => {
  const enrollments = await Enrollment.find({ userId: req.user.id }).lean();

  const courseIds = enrollments.map(e => e.courseId);
  const courses = await Course.find({ _id: { $in: courseIds } }).lean();

  const merged = enrollments.map(e => ({
    ...e,
    course: courses.find(c => String(c._id) === String(e.courseId))
  }));

  res.json(merged);
});

// --------------------------------------------------
// COMPLETE LESSON
// --------------------------------------------------
router.patch("/:enrollmentId/complete-lesson", authMiddleware, async (req, res) => {
  const { enrollmentId } = req.params;
  const { lessonId } = req.body;

  const enrollment = await Enrollment.findById(enrollmentId);
  if (!enrollment) {
    return res.status(404).json({ message: "Enrollment not found" });
  }

  if (!enrollment.completedLessonIds.includes(lessonId)) {
    enrollment.completedLessonIds.push(lessonId);
  }

  const course = await Course.findById(enrollment.courseId);

  const totalLessons = course.modules.reduce(
    (sum, m) => sum + m.lessons.length,
    0
  );

  enrollment.progress = Math.round(
    (enrollment.completedLessonIds.length / totalLessons) * 100
  );

  if (enrollment.completedLessonIds.length === totalLessons) {
    enrollment.progress = 100; // Ensure progress is set to 100
    enrollment.completedAt = new Date();
    console.log(`Course ${enrollment.courseId} completed by user ${req.user.id}`);

    try {
      // Create completion record
      const user = await User.findById(req.user.id);
      const completion = new Completion({
        userId: req.user.id,
        courseId: enrollment.courseId,
        courseDetails: {
          title: course.title,
          instructor: course.instructor,
          category: course.category,
          description: course.description,
          tags: course.tags,
          thumbnail: course.thumbnail,
          duration: course.duration,
          modules: course.modules.map(m => ({
            title: m.title,
            duration: m.duration,
            lessons: m.lessons.map(l => ({
              lessonId: l.lessonId,
              title: l.title,
              duration: l.duration,
              type: l.type
            }))
          })),
          price: course.price,
          isFree: course.isFree
        },
        userDetails: {
          name: user.name,
          email: user.email
        },
        completedAt: new Date()
      });
      await completion.save();
      console.log(`Completion record saved for user ${req.userId}`);
    } catch (error) {
      console.error(`Error saving completion: ${error}`);
    }
  }

  await enrollment.save();
  res.json(enrollment);
});

// --------------------------------------------------
// GET USER ENROLLMENTS (for admin)
// --------------------------------------------------
router.get("/user/:userId", async (req, res) => {
  const { userId } = req.params;

  const enrollments = await Enrollment.find({ userId }).lean();

  const courseIds = enrollments.map(e => e.courseId);
  const courses = await Course.find({ _id: { $in: courseIds } }).lean();

  const merged = enrollments.map(e => ({
    ...e,
    course: courses.find(c => String(c._id) === String(e.courseId))
  }));

  res.json(merged);
});

export default router;
