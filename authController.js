const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, skills, location } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "Name, email and password are required." });
    if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters." });
    const normalizedEmail = email.toLowerCase().trim();
    if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ message: "Email is already registered." });
    const adminEmail = (process.env.ADMIN_EMAIL || "").toLowerCase().trim();
    const safeRole = adminEmail && normalizedEmail === adminEmail ? "admin" : (role === "employer" ? "employer" : "jobseeker");
    const user = await User.create({
      name: name.trim(), email: normalizedEmail, password: await bcrypt.hash(password, 12),
      role: safeRole, skills: Array.isArray(skills) ? skills : String(skills || "").split(",").map(s => s.trim()).filter(Boolean),
      location: location || ""
    });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, skills: user.skills } });
  } catch (e) { res.status(500).json({ message: "Could not create account." }); }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email || "").toLowerCase().trim() }).select("+password");
    if (!user || !(await bcrypt.compare(password || "", user.password))) return res.status(401).json({ message: "Incorrect email or password." });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, skills: user.skills } });
  } catch { res.status(500).json({ message: "Login failed." }); }
};
