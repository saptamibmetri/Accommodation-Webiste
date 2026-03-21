const express = require("express");
const router = express.Router();

router.get("/",async (req,res)=>{
    res.send("wel come to listing page ")
});

module.exports = router;
