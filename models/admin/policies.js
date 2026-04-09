const mongoose = require("mongoose");

const ruleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },

  type: {
    type: String,
    enum: ["restriction", "timing", "general"],
    default: "general",
    index: true,
  },

  icon: {
    type: String, // optional (UI use)
  },

  description: {
    type: String, // optional detailed explanation
  }
}, { timestamps: true });


const Policies = mongoose.model("Policies", ruleSchema);
module.exports = Policies;
