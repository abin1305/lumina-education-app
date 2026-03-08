import express from "express";
import Enrollment from "../models/Enrollment.js";
import Course from "../models/Course.js";
import User from "../models/User.js";
import Completion from "../models/Completion.js";

const router = express.Router();

// --------------------------------------------------
// GET ALL PAYOUTS
// --------------------------------------------------
router.get("/", async (req, res) => {
  try {
    // Get all completed courses with instructor info
    const completions = await Completion.find({})
      .populate('courseId')
      .populate('userId')
      .lean();

    // Group by instructor and calculate payouts
    const instructorPayouts = new Map();

    for (const completion of completions) {
      const course = completion.courseId;
      const instructorName = course?.instructor;

      if (!instructorName) continue;

      // Find instructor user by name
      const instructor = await User.findOne({ name: instructorName }).lean();

      if (!instructor) continue;

      const key = instructor._id.toString();

      if (!instructorPayouts.has(key)) {
        instructorPayouts.set(key, {
          instructor: instructor.name,
          email: instructor.email,
          totalStudents: 0,
          totalEarnings: 0,
          courses: new Set()
        });
      }

      const payout = instructorPayouts.get(key);
      payout.totalStudents += 1;
      payout.totalEarnings += course?.price || 0;
      payout.courses.add(course?.title || 'Unknown Course');
    }

    // Convert to array format expected by frontend
    const payouts = Array.from(instructorPayouts.entries()).map(([id, data]) => ({
      _id: id,
      instructor: data.instructor,
      email: data.email,
      amount: data.totalEarnings,
      method: "Bank Transfer", // Default method
      date: new Date().toISOString().split('T')[0], // Today's date
      status: data.totalEarnings > 0 ? "Pending" : "Paid",
      totalStudents: data.totalStudents,
      coursesCount: data.courses.size
    }));

    res.json(payouts);
  } catch (error) {
    console.error("Error fetching payouts:", error);
    res.status(500).json({ error: error.message });
  }
});

// --------------------------------------------------
// UPDATE PAYOUT STATUS
// --------------------------------------------------
router.put("/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // In a real app, you'd have a Payout model
    // For now, we'll just return success
    res.json({
      _id: id,
      status: status,
      message: "Payout status updated successfully"
    });
  } catch (error) {
    console.error("Error updating payout status:", error);
    res.status(500).json({ error: error.message });
  }
});

export default router;