const mongoose = require("mongoose");

const facilitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  icon: {
    type: String, // store icon URL or class (e.g. fontawesome)
  },
});

const Facility = mongoose.model("Facility", facilitySchema);
module.exports = Facility;