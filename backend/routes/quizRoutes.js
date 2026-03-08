import express from "express";
import QuizResult from "../models/QuizResult.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Submit quiz result
router.post("/submit", authMiddleware, async (req, res) => {
  try {
    const { courseId, lessonId, quizData, userAnswer } = req.body;
    const userId = req.user.id;

    const isCorrect = userAnswer === quizData.correctAnswer;
    const marksObtained = isCorrect ? parseInt(quizData.marks) : 0;

    const quizResult = await QuizResult.create({
      userId,
      courseId,
      lessonId,
      quizData,
      userAnswer,
      isCorrect,
      marksObtained
    });

    res.json({ success: true, quizResult });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get quiz results for a course
router.get("/course/:courseId", authMiddleware, async (req, res) => {
  try {
    const { courseId } = req.params;
    const results = await QuizResult.find({ courseId }).populate('userId', 'name email');
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get quiz results for a user
router.get("/user", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const results = await QuizResult.find({ userId }).populate('courseId', 'title');
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;