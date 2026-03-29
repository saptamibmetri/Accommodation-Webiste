const express = require("express");
const router = express.Router();

const mongoose = require("mongoose");

const Listing = require("../../models/admin/listing");
const Facilities = require("../../models/admin/facility");

const isAdmin = require("../../middleware/adminlogin");
const upload = require("../../config/multer");

// 🔐 Protect all routes
router.use(isAdmin);


// ===============================
// ✅ ALL LISTINGS
// ===============================
router.get("/", async (req, res) => {
  try {
    const listings = await Listing.find({}).populate("facilities");
    res.render("admin/all_listings.ejs", { listings });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching listings");
  }
});



// ===============================
// ✅ NEW LISTING FORM
// ===============================
router.get("/new", async (req, res) => {
  try {
    const facilities = await Facilities.find({});
    res.render("admin/new_listing.ejs", { facilities });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading form");
  }
});



// ===============================
// ✅ CREATE LISTING
// ===============================
router.post("/", upload.array("images", 7), async (req, res) => {
  try {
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
      nearbyPlaces,
      customFacilities   // ✅ IMPORTANT
    } = req.body;

    // ===============================
    // ✅ 1. NORMALIZE EXISTING FACILITIES
    // ===============================
    if (!facilities) facilities = [];
    if (!Array.isArray(facilities)) facilities = [facilities];

    // ===============================
    // ✅ 2. HANDLE CUSTOM FACILITIES
    // ===============================
    let customFacilityIds = [];

    if (customFacilities) {
      const customArray = Object.values(customFacilities);

      for (let f of customArray) {
        if (!f.name) continue;

        // check if already exists
        let existing = await Facilities.findOne({
          name: f.name.toLowerCase()
        });

        if (existing) {
          customFacilityIds.push(existing._id);
        } else {
          const newFacility = await Facilities.create({
            name: f.name,
            icon: f.icon
          });

          customFacilityIds.push(newFacility._id);
        }
      }
    }

    // ===============================
    // ✅ 3. MERGE BOTH
    // ===============================
    const allFacilities = [...facilities, ...customFacilityIds];

    // ===============================
    // ✅ 4. NORMALIZE NEARBY PLACES
    // ===============================
    let nearbyArray = [];
    if (nearbyPlaces) {
      nearbyArray = Object.values(nearbyPlaces);
    }

    // ===============================
    // ✅ 5. HANDLE IMAGES (CLOUDINARY)
    // ===============================
    const imageData = (req.files || []).map(file => ({
      url: file.path,
      public_id: file.filename
    }));

    // ===============================
    // ✅ 6. CREATE LISTING
    // ===============================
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
      facilities: allFacilities,   // ✅ FIXED
      nearbyPlaces: nearbyArray,
      images: imageData
    });

    await newListing.save();

    res.redirect("/admin/listing");

  } catch (err) {
    console.error("ERROR:", err);
    res.status(500).send("Error creating listing");
  }
});

// ===============================
// ✅ VIEW SINGLE LISTING
// ===============================
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).send("Invalid ID");
    }

    const listings = await Listing.findById(id).populate("facilities");

    if (!listings) {
      return res.status(404).send("Listing not found");
    }

    res.render("admin/view_listings.ejs", { listings });

  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching listing");
  }
});



// ===============================
// ✅ EDIT FORM
// ===============================
router.get("/:id/edit", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).send("Invalid ID");
    }

    const listing = await Listing.findById(id).populate("facilities");
    const facilities = await Facilities.find({});

    if (!listing) {
      return res.status(404).send("Listing not found");
    }

    res.render("admin/edit_listing.ejs", { listing, facilities });

  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading edit page");
  }
});



// ===============================
// ✅ UPDATE LISTING
// ===============================
router.put("/:id", upload.array("images", 5), async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).send("Invalid ID");
    }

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
      nearbyPlaces,
      customFacilities   // ✅ ADD THIS
    } = req.body;

    // ===============================
    // ✅ 1. NORMALIZE EXISTING FACILITIES
    // ===============================
    if (!facilities) facilities = [];
    if (!Array.isArray(facilities)) facilities = [facilities];

    // ===============================
    // ✅ 2. HANDLE CUSTOM FACILITIES
    // ===============================
    let customFacilityIds = [];

    if (customFacilities) {
      const customArray = Object.values(customFacilities);

      for (let f of customArray) {
        if (!f.name) continue;

        let existing = await Facilities.findOne({
          name: f.name.toLowerCase()
        });

        if (existing) {
          customFacilityIds.push(existing._id);
        } else {
          const newFacility = await Facilities.create({
            name: f.name,
            icon: f.icon
          });

          customFacilityIds.push(newFacility._id);
        }
      }
    }

    // ===============================
    // ✅ 3. MERGE BOTH
    // ===============================
    const allFacilities = [...facilities, ...customFacilityIds];

    // ===============================
    // ✅ 4. NORMALIZE NEARBY
    // ===============================
    let nearbyArray = [];
    if (nearbyPlaces) {
      nearbyArray = Object.values(nearbyPlaces);
    }

    // ===============================
    // ✅ 5. BUILD UPDATE DATA
    // ===============================
    let updateData = {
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
      facilities: allFacilities,
      nearbyPlaces: nearbyArray
    };

    // ===============================
    // ✅ 6. HANDLE IMAGE UPDATE
    // ===============================
    if (req.files && req.files.length > 0) {
      const imageData = req.files.map(file => ({
        url: file.path,
        public_id: file.filename
      }));

      updateData.images = imageData;  // ✅ IMPORTANT
    }

    // ===============================
    // ✅ 7. UPDATE DB
    // ===============================
    const updatedListing = await Listing.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedListing) {
      return res.status(404).send("Listing not found");
    }

    res.redirect(`/admin/listing/${id}`);

  } catch (err) {
    console.error("UPDATE ERROR:", err);
    res.status(500).send("Error updating listing");
  }
});


// ===============================
// ✅ DELETE LISTING
// ===============================
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).send("Invalid ID");
    }

    const deletedListing = await Listing.findByIdAndDelete(id);

    if (!deletedListing) {
      return res.status(404).send("Listing not found");
    }

    res.redirect("/admin/listing");

  } catch (err) {
    console.error(err);
    res.status(500).send("Error deleting listing");
  }
});


module.exports = router;