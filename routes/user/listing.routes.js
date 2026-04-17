const express = require("express");
const router = express.Router();

const Listing = require("../../models/admin/listing");
const Facilities = require("../../models/admin/facility");
const mongoose = require("mongoose");


// ✅ ALL LISTINGS
router.get("/", async (req, res) => {
  const listings = await Listing.find({}).populate("facilities");
  
  res.render("user/listing.ejs", { listings });
});



// ✅ SINGLE VIEW (LAST)
router.get("/:id", async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).send("Invalid ID");
  }

  const listings = await Listing.findById(id).populate("facilities").populate("policies");

  if (!listings) {
    return res.status(404).send("Not found");
  }

  res.render("user/view.ejs", { listings });
});


module.exports = router;


