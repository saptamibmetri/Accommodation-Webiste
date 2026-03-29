require("dotenv").config();

// EXPRESS
const express = require("express");
const app = express();
const port = 8080;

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

app.use("/uploads", express.static("uploads"));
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

// TEST ROUTES
app.get("/testlisting", async (req, res) => {
  try {
    const simplelisting = new Listing({
      title: "Boys PG near MIT College",
      description: "Clean and affordable PG with food and WiFi included.",
      propertyType: "Boys PG",
      roomCapacity: 2,
      monthlyRent: 7500,
      deposit: 5000,
      location: {
        city: "Pune",
        area: "Kothrud",
        address: "Near MIT College Road, Kothrud"
      },
      contactNumber: "9876543210",
      facilities: [
        "69c0066ebd817f461cb84e90",
        "69c0066ebd817f461cb84e93"
      ],
      nearbyPlaces: [
        { name: "MIT College", type: "college", distance: 0.5 }
      ],
      images: [
        {
          url: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2",
          public_id: "pg1"
        }
      ],
      status: "available",
      availableFrom: new Date("2026-04-01")
    });

    await simplelisting.save();
    res.send(simplelisting);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.get("/testfacility", async (req, res) => {
  try {
    const facilities = [
      { name: "wifi", icon: "🛜" },
      { name: "ac", icon: "🌬️" }
    ];

    const inserted = [];

    for (let f of facilities) {
      const exists = await Facility.findOne({ name: f.name });
      if (!exists) {
        const newFacility = new Facility(f);
        await newFacility.save();
        inserted.push(newFacility);
      }
    }

    res.send({ message: "Facilities added", data: inserted });

  } catch (err) {
    res.status(500).send(err.message);
  }
});

// DEFAULT ROUTE
app.use((req, res) => {
  res.redirect("/listing");
});

// SERVER START
app.listen(port, () => {
  console.log(`Server running at ${port}`);
});