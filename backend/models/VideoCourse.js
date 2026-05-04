const mongoose = require("mongoose");

const videoCourseSchema = new mongoose.Schema({
  // Links to your existing authentication system
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  // Unique identifier for routing (e.g., used in /course/:courseId)
  courseId: {
    type: String,
    required: true,
    unique: true,
  },
  courseName: {
    type: String,
    required: true,
  },
  // The exact prompt the user entered
  userInput: {
    type: String,
    required: true,
  },
  // e.g., "full course" or "quick explain video"
  courseType: {
    type: String,
    required: true,
  },
  // Stores the strict JSON output from Gemini AI (chapters, descriptions)
  courseLayout: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("VideoCourse", videoCourseSchema);
