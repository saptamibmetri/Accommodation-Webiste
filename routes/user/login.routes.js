const express = require("express");
const router = express.Router();
const admin = require("../../firebaseAdmin");
const User = require("../../models/admin/user"); // 👈 import your model

router.post("/login", async (req, res) => {

  const { token } = req.body;

  if (!token) {
    console.log("❌ NO TOKEN");
    return res.status(400).json({ message: "Token required" });
  }

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
   
    const phone = decodedToken.phone_number;
    const uid = decodedToken.uid;

   

    if (!phone) {
      console.log("❌ PHONE NOT FOUND IN TOKEN");
      return res.status(400).json({ message: "Phone not available" });
    }

    let user = await User.findOne({ phone });
   

    if (!user) {
      user = await User.create({ phone });
      console.log("🆕 USER CREATED:", user);
    }

    req.session.user = {
      id: user._id,
      phone: user.phone,
      isLoggedIn: true,
    };

    res.json({ success: true });

  } catch (error) {
    console.error("❌ ERROR:", error);
    res.status(401).json({ message: "Invalid token" });
  }
});

module.exports = router;