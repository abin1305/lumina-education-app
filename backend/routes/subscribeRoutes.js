import express from "express";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
import Subscriber from "../routes/Subscriber.js";
dotenv.config();

const router = express.Router();

// Check credentials on load
if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
  console.warn("⚠️  WARNING: EMAIL_USER or EMAIL_PASS missing in .env. Subscription emails will fail.");
}

// Email transporter configuration
// For Gmail: set EMAIL_USER and EMAIL_PASS in .env
// For Ethereal (testing): set EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS in .env
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Email validation helper
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Function to send "Thank You" email to the user
async function sendThankYouEmail(userEmail) {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: userEmail,
    subject: 'Thank You for Subscribing! 🎉',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #0056FF;">Welcome to Our Community!</h1>
        <p>Thank you for subscribing to our updates. We're excited to have you on board!</p>
        
        <div style="background-color: #f5f5f5; padding: 20px; border-radius: 10px; margin: 20px 0;">
          <h3>What to expect:</h3>
          <ul>
            <li>Weekly updates</li>
            <li>Exclusive content</li>
            <li>Special offers</li>
          </ul>
        </div>
        
        <p>If you have any questions, feel free to reply to this email.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
}

// Function to send notification to Admin
async function sendNotificationToAdmin(userEmail) {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: process.env.ADMIN_EMAIL || process.env.EMAIL_USER, // Defaults to sender if ADMIN_EMAIL not set
    subject: '🎯 New Newsletter Subscriber!',
    html: `
      <div style="font-family: Arial, sans-serif;">
        <h2>New Subscriber Alert!</h2>
        <p><strong>Email:</strong> ${userEmail}</p>
        <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>
        <p>Check database for total count.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
}

// POST /api/subscribe
router.post('/', async (req, res) => {
  try {
    const { email } = req.body;

    // Check for email configuration before attempting to send
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.error("❌ Email credentials missing in .env file");
      return res.status(500).json({ error: 'Server configuration error: Email credentials missing' });
    }

    // Validate email
    if (!email || !isValidEmail(email)) {
      console.log(`Subscription rejected: Invalid email format - ${email}`);
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }

    // Check if already subscribed (Database check)
    const existingSubscriber = await Subscriber.findOne({ email });
    if (existingSubscriber) {
      console.log(`Subscription rejected: Already subscribed - ${email}`);
      return res.status(400).json({ error: 'This email is already subscribed' });
    }

    // 1. Send thank you email to user
    await sendThankYouEmail(email);
    
    // 2. Send notification email to admin
    await sendNotificationToAdmin(email);
    
    // 3. Save to MongoDB
    await Subscriber.create({ email });
    
    console.log(`New subscriber: ${email}`);
    
    res.status(200).json({
      success: true,
      message: 'Subscription successful! Check your email for confirmation.'
    });

  } catch (error) {
    console.error('Subscription error:', error);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// GET /api/subscribe (Admin utility to see list from DB)
router.get('/', async (req, res) => {
  try {
    const subscribers = await Subscriber.find().sort({ subscribedAt: -1 });
    res.json({ count: subscribers.length, subscribers });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch subscribers" });
  }
});

export default router;