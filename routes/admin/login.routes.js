const express = require("express");
const router = express.Router();


router.get("/login",(req,res)=>{
   res.render("admin/login.ejs")
});
const bcrypt = require('bcrypt');

router.post('/login', async (req, res) => {
    const { username, password } = req.body;

    // check username
    if (username !== process.env.ADMIN_USERNAME) {
        return res.send("Wrong credentials");
    }

    // check password with hash
    const isMatch = await bcrypt.compare(
        password,
        process.env.ADMIN_PASSWORD_HASH
    );

    if (!isMatch) {
        return res.send("Wrong credentials");
    }

    // success → create session
    req.session.isAdmin = true;

    res.redirect('/admin/listing');

});

module.exports = router;