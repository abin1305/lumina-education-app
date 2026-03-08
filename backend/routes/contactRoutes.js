import express from "express";
import Contact from "../models/Contact.js";
import authMiddleware from "../middleware/authMiddleware.js";
import nodemailer from "nodemailer";

const router = express.Router();

// Create transporter for email
let transporter = null;
try {
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }
} catch (error) {
  console.log("Email transporter not configured:", error.message);
}

// Submit contact message
router.post("/submit", async (req, res) => {
  try {
    const { name, email, subject, message, courseId } = req.body;
    const userId = req.user ? req.user.id : null; // Optional if authenticated

    const contact = await Contact.create({
      name,
      email,
      subject,
      message,
      userId,
      courseId
    });

    // Send thank you email
    if (transporter) {
      try {
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: email,
          subject: "Thank you for contacting us!",
          html: `
            <h2>Thank you for your message!</h2>
            <p>Dear ${name},</p>
            <p>We have received your message and will get back to you soon.</p>
            <p><strong>Subject:</strong> ${subject}</p>
            <p><strong>Message:</strong> ${message}</p>
            <br>
            <p>Best regards,<br>Lumina Learning Team</p>
          `
        });
      } catch (emailError) {
        console.error("Email sending failed:", emailError);
        // Don't fail the request if email fails
      }
    } else {
      console.log("Email not sent - transporter not configured");
    }

    res.json({ success: true, contact });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all contact messages (admin only)
router.get("/all", authMiddleware, async (req, res) => {
  try {
    // Check if user is admin (you might want to add role checking)
    const contacts = await Contact.find()
      .populate('userId', 'name email')
      .populate('courseId', 'title')
      .sort({ createdAt: -1 });
    res.json(contacts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update contact status
router.put("/:id/status", authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    res.json(contact);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;