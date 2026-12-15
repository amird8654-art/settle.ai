const mongoose = require("mongoose");
const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  company: { type: String, required: true, trim: true, maxlength: 120 },
  location: { type: String, required: true, trim: true },
  type: { type: String, enum: ["Full-time","Part-time","Internship","Contract","Remote"], default: "Full-time" },
  salary: { type: String, default: "Not disclosed" },
  description: { type: String, required: true, maxlength: 8000 },
  skills: [{ type: String, trim: true }],
  employer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  isApproved: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});
jobSchema.index({ title: "text", company: "text", description: "text", location: "text" });
module.exports = mongoose.model("Job", jobSchema);
