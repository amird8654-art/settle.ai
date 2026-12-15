const User = require("../models/User");
const Job = require("../models/Job");
const Application = require("../models/Application");
exports.stats = async (_req, res) => {
  const [users, jobs, applications, seekers, employers] = await Promise.all([
    User.countDocuments(), Job.countDocuments(), Application.countDocuments(),
    User.countDocuments({ role: "jobseeker" }), User.countDocuments({ role: "employer" })
  ]);
  res.json({ users, jobs, applications, seekers, employers });
};
exports.users = async (_req, res) => res.json(await User.find().select("-password").sort({ createdAt: -1 }));
exports.jobs = async (_req, res) => res.json(await Job.find().populate("employer", "name email").sort({ createdAt: -1 }));
exports.deleteUser = async (req, res) => {
  if (req.params.id === req.user._id.toString()) return res.status(400).json({ message: "You cannot delete your own admin account." });
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: "User deleted." });
};
