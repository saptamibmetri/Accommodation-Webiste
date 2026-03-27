// const express = require("express");
// const router = express.Router();
// const Facilities = require("../../models/admin/facility");

// router.get("/new",async (req,res)=>{
//     const facilities = await Facilities.find({});
//     res.render("admin/new_listing.ejs",{facilities}); 
// });

// // ✅ CREATE LISTING
// router.post("/", async (req, res) => {
//   try {
//     let {
//       title,
//       description,
//       propertyType,
//       roomCapacity,
//       monthlyRent,
//       deposit,
//       location,
//       contactNumber,
//       status,
//       availableFrom,
//       facilities,
//       nearbyPlaces,
//       customFacilities
//     } = req.body;

//     // 🔥 Ensure facilities is always array
//     if (!facilities) facilities = [];
//     if (!Array.isArray(facilities)) facilities = [facilities];

//     // 🔥 Handle custom facilities (SAVE TO DB + PUSH IDS)
//     if (customFacilities) {
//       const customArray = Object.values(customFacilities);

//       for (let f of customArray) {
//         const newFacility = new Facility({
//           name: f.name.toLowerCase(),
//           icon: f.icon || "⚙️"
//         });

//         await newFacility.save();
//         facilities.push(newFacility._id);
//       }
//     }

//     // 🔥 Convert nearbyPlaces object → array
//     let nearbyArray = [];
//     if (nearbyPlaces) {
//       nearbyArray = Object.values(nearbyPlaces);
//     }

//     // 🔥 Create Listing
//     const newListing = new Listing({
//       title,
//       description,
//       propertyType,
//       roomCapacity,
//       monthlyRent,
//       deposit,
//       location,
//       contactNumber,
//       status,
//       availableFrom,
//       facilities,
//       nearbyPlaces: nearbyArray,
//       images: [] // will handle later (Cloudinary)
//     });

//     await newListing.save();

//     res.redirect("/admin/listing");

//   } catch (err) {
//     console.error(err);
//     res.status(500).send("Error creating listing");
//   }
// });


// module.exports = router;