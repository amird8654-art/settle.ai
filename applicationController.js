const Application = require("../models/Application");
const Job = require("../models/Job");

exports.apply = async (req, res) => {
  try {
    const { jobId, coverLetter = "" } = req.body;
    if (!req.file) return res.status(400).json({ message: "Please attach your resume." });
    const job = await Job.findById(jobId);
    if (!job || !job.isApproved) return res.status(404).json({ message: "Job not found." });
    if (job.employer.toString() === req.user._id.toString()) return res.status(400).json({ message: "You cannot apply to your own job." });
    const exists = await Application.findOne({ job: jobId, applicant: req.user._id });
    if (exists) return res.status(409).json({ message: "You have already applied to this job." });
    const app = await Application.create({
      job: jobId, applicant: req.user._id, resumePath: `/uploads/resumes/${req.file.filename}`,
      resumeOriginalName: req.file.originalname, coverLetter
    });
    res.status(201).json({ message: "Application submitted successfully.", application: app });
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ message: "You have already applied to this job." });
    res.status(500).json({ message: "Could not submit application." });
  }
};

exports.mine = async (req, res) => {
  const apps = await Application.find({ applicant: req.user._id }).populate("job").sort({ createdAt: -1 });
  res.json(apps);
};

exports.forJob = async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job) return res.status(404).json({ message: "Job not found." });
  if (job.employer.toString() !== req.user._id.toString() && req.user.role !== "admin") return res.status(403).json({ message: "Not your job listing." });
  const apps = await Application.find({ job: job._id }).populate("applicant", "name email skills location").sort({ createdAt: -1 });
  res.json(apps);
};

exports.updateStatus = async (req, res) => {
  const { status } = req.body;
  if (!["Shortlisted", "Rejected", "Hired", "Applied"].includes(status)) return res.status(400).json({ message: "Invalid application status." });
  const app = await Application.findById(req.params.id).populate("job");
  if (!app) return res.status(404).json({ message: "Application not found." });
  if (app.job.employer.toString() !== req.user._id.toString() && req.user.role !== "admin") return res.status(403).json({ message: "Not authorized." });
  app.status = status;
  await app.save();
  res.json({ message: "Application status updated.", application: app });
};
