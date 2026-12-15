const mongoose = require("mongoose");
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ["jobseeker", "employer", "admin"], default: "jobseeker" },
  skills: [{ type: String, trim: true }],
  location: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model("User", userSchema);
