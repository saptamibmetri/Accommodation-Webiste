const express = require("express");
const router = express.Router();

const mongoose = require("mongoose");

const Listing = require("../../models/admin/listing");
const Facilities = require("../../models/admin/facility");

const isAdmin = require("../../middleware/adminlogin");
const upload = require("../../config/multer");

// ✅ ONLY THIS EXTRA
const cloudinary = require("../../cloudinary");


// ✅ ADD HERE
const streamUpload = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      { folder: "listings" },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    ).end(fileBuffer);
  });
};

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
router.post("/", upload.array("images", 15), async (req, res) => {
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
      customFacilities
    } = req.body;


    if (!facilities) facilities = [];
    if (!Array.isArray(facilities)) facilities = [facilities];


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


    const allFacilities = [...facilities, ...customFacilityIds];


    let nearbyArray = [];
    if (nearbyPlaces) {
      nearbyArray = Object.values(nearbyPlaces);
    }

    // ✅ SIMPLE CLOUDINARY UPLOAD
    const imageData = [];

    for (let file of req.files || []) {
      const result = await streamUpload(file.buffer);

      imageData.push({
        url: result.secure_url,
        public_id: result.public_id
      });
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
      facilities: allFacilities,
      nearbyPlaces: nearbyArray,
      images: imageData
    });

    await newListing.save();

    res.redirect("/admin/listing");

  } catch (err) {
    console.error(err);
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
      customFacilities
    } = req.body;


    if (!facilities) facilities = [];
    if (!Array.isArray(facilities)) facilities = [facilities];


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


    const allFacilities = [...facilities, ...customFacilityIds];


    let nearbyArray = [];
    if (nearbyPlaces) {
      nearbyArray = Object.values(nearbyPlaces);
    }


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

    // ✅ APPEND NEW IMAGES
    if (req.files && req.files.length > 0) {
      const newImages = [];

      for (let file of req.files) {
        const result = await streamUpload(file.buffer);

        newImages.push({
          url: result.secure_url,
          public_id: result.public_id
        });
      }

      updateData.$push = { images: { $each: newImages } };
    }

    const updatedListing = await Listing.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );


    res.redirect(`/admin/listing/${id}`);

  } catch (err) {
    console.error(err);
    res.status(500).send("Error updating listing");
  }
});


// ===============================
// ✅ DELETE LISTING
// ===============================
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    await Listing.findByIdAndDelete(id);

    res.redirect("/admin/listing");

  } catch (err) {
    console.error(err);
    res.status(500).send("Error deleting listing");
  }
});


module.exports = router;