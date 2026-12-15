const mongoose = require("mongoose");
const applicationSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  resumePath: { type: String, required: true },
  resumeOriginalName: { type: String, required: true },
  coverLetter: { type: String, default: "", maxlength: 3000 },
  status: { type: String, enum: ["Applied","Shortlisted","Rejected","Hired"], default: "Applied" },
  createdAt: { type: Date, default: Date.now }
});
applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });
module.exports = mongoose.model("Application", applicationSchema);
