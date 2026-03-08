require('dotenv').config();
const mongoose = require('mongoose');

async function checkDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/lumina');
    console.log('Connected to database');

    const Enrollment = require('./models/Enrollment.js');
    const Completion = require('./models/Completion.js');

    const enrollments = await Enrollment.find({}).limit(10);
    console.log('Enrollments found:', enrollments.length);
    enrollments.forEach((e, i) => {
      console.log('Enrollment ' + (i+1) + ': courseId=' + e.courseId + ', progress=' + e.progress + ', completedLessons=' + (e.completedLessonIds?.length || 0));
    });

    const completions = await Completion.find({}).limit(10);
    console.log('Completions found:', completions.length);
    completions.forEach((c, i) => {
      console.log('Completion ' + (i+1) + ': courseId=' + c.courseId + ', userId=' + c.userId);
    });

    mongoose.connection.close();
  } catch (err) {
    console.error('Error:', err);
    mongoose.connection.close();
  }
}

checkDatabase();