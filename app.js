require("dotenv").config();

// EXPRESS
const express = require("express");
const app = express();
const port = process.env.PORT || 8080 ;

// DB CONNECTION
const connectDB = require("./config/db");
connectDB();

// MODELS
const Listing = require("./models/admin/listing");
const Facility = require("./models/admin/facility");

// MIDDLEWARE
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const path = require("path");
const methodOverride = require("method-override");
app.use(methodOverride("_method"));


app.use(express.static(path.join(__dirname, "public")));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// SESSION
const session = require("express-session");
app.use(session({
  secret: process.env.SESSION_SECRET ,
  resave: false,
  saveUninitialized: false
}));
// ROUTES
const listingRoutes = require("./routes/admin/listing.routes");
app.use("/admin/listing", listingRoutes);

const userRoutes = require("./routes/user/listing.routes");
app.use("/listing", userRoutes);

const loginRoutes = require("./routes/admin/login.routes");
app.use("/admin", loginRoutes);

app.get("/login", (req, res) => {
  res.render("user/login.ejs");
});

const  userlogin = require("./routes/user/login.routes")
app.use("/api/auth", userlogin);

app.get("/", (req, res) => {
  res.render("user/home.ejs");   // this will render views/home.ejs
});

app.use((req, res) => {
  res.redirect("/");
});

// SERVER START
app.listen(port, () => {
  console.log(`Server running at ${port}`);
});