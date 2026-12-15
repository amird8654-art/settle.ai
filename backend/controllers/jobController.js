const Job = require("../models/Job");

exports.list = async (req, res) => {
  try {
    const { q, location, type } = req.query;
    const filter = { isApproved: true };
    if (type && type !== "All") filter.type = type;
    if (location) filter.location = { $regex: location, $options: "i" };
    let query = Job.find(filter).populate("employer", "name").sort({ createdAt: -1 });
    if (q) query = Job.find({ ...filter, $text: { $search: q } }).populate("employer", "name").sort({ createdAt: -1 });
    res.json(await query.limit(100));
  } catch { res.status(500).json({ message: "Could not load jobs." }); }
};

exports.getOne = async (req, res) => {
  const job = await Job.findById(req.params.id).populate("employer", "name");
  if (!job || !job.isApproved) return res.status(404).json({ message: "Job not found." });
  res.json(job);
};

exports.create = async (req, res) => {
  try {
    const { title, company, location, type, salary, description, skills } = req.body;
    if (!title || !company || !location || !description) return res.status(400).json({ message: "Please complete all required fields." });
    const job = await Job.create({ title, company, location, type, salary, description, skills: String(skills || "").split(",").map(s => s.trim()).filter(Boolean), employer: req.user._id });
    res.status(201).json(job);
  } catch { res.status(500).json({ message: "Could not create job." }); }
};

exports.mine = async (req, res) => res.json(await Job.find({ employer: req.user._id }).sort({ createdAt: -1 }));

exports.remove = async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: "Job not found." });
  if (job.employer.toString() !== req.user._id.toString() && req.user.role !== "admin") return res.status(403).json({ message: "Not your job listing." });
  await job.deleteOne();
  res.json({ message: "Job deleted." });
};
