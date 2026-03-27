// const express = require("express");
// const router = express.Router();

// const Listing = require("../../models/admin/listing");


// router.get("/:id",async (req,res)=>{
//     let {id} = req.params;
//     const listings = await Listing.findById(id).populate("facilities");
    
//     res.render("admin/view_listings.ejs",{listings}); 
// });

// module.exports = router;