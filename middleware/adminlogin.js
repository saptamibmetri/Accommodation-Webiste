// middleware/isAdmin.js

const isAdmin = (req, res, next) => {
    if (!req.session || !req.session.isAdmin) {
        return res.redirect("/admin/login"); // block access
    }

    next(); // allow access
};

module.exports = isAdmin;