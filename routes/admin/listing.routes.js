const express = require("express");
const router = express.Router();

const Listing = require("../../models/admin/listing");
const Facilities = require("../../models/admin/facility");
const mongoose = require("mongoose");

const multer = require("multer");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// ✅ ALL LISTINGS
router.get("/", async (req, res) => {
  const listings = await Listing.find({}).populate("facilities");
  res.render("admin/all_listings.ejs", { listings });
});


// ✅ NEW FORM (IMPORTANT: BEFORE :id)
router.get("/new", async (req, res) => {
  const facilities = await Facilities.find({});
  res.render("admin/new_listing.ejs", { facilities });
});


// ✅ CREATE
router.post("/", upload.array("images"), async (req, res) => {
  try {
     // 🔥 now you will see data

    let {
      title,
      description,
      propertyType,
      roomCapacity,
      monthlyRent,
      deposit,
      location,
      contactNumber,
      status,
      availableFrom,
      facilities,
      nearbyPlaces
    } = req.body;

    // ✅ Fix facilities (string → array)
    if (!facilities) facilities = [];
    if (!Array.isArray(facilities)) facilities = [facilities];

    // ✅ Fix nearbyPlaces (object → array)
    let nearbyArray = [];
    if (nearbyPlaces) {
      nearbyArray = Object.values(nearbyPlaces);
    }

    const newListing = new Listing({
      title,
      description,
      propertyType,
      roomCapacity,
      monthlyRent,
      deposit,
      location,
      contactNumber,
      status,
      availableFrom,
      facilities,
      nearbyPlaces: nearbyArray,
      images: [] // will add later
    });

    await newListing.save();

    res.redirect("/admin/listing");

  } catch (err) {
    console.error(err);
    res.status(500).send("Error creating listing");
  }
});

// ✅ SINGLE VIEW (LAST)
router.get("/:id", async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).send("Invalid ID");
  }

  const listings = await Listing.findById(id).populate("facilities");

  if (!listings) {
    return res.status(404).send("Not found");
  }

  res.render("admin/view_listings.ejs", { listings });
});

module.exports = router;