
//- EXPRESS -//
const express = require("express")
const app = express();
const port = 8080;
const Listing = require("./models/admin/listing")

app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));

// Path //
const path = require("path");

const methodOverride = require("method-override");

// 🔥 add this
app.use(methodOverride("_method"));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// public //
app.use(express.static(path.join(__dirname, "public")));

// Server Start
app.listen(port, () => {
  console.log(`Server running at ${port}`);
});

// MONGOOSE
const mongoose = require("mongoose");

const dburl = "mongodb://127.0.0.1:27017/test2"

// MongoDB Connection
main()
  .then(() => {
    console.log("MongoDB Connected");
  })
  .catch(err => {
    console.log(" MongoDB Connection Error:", err);
  });

async function main() {
  await mongoose.connect(dburl);
}



const Facility = require("./models/admin/facility");
app.get("/testlisting", async (req, res) => {
  try {
    let simplelisting = new Listing({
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

      // 🔥 ADD FACILITY OBJECT IDS HERE
      facilities: [
        "69c0066ebd817f461cb84e90", // wifi
        "69c0066ebd817f461cb84e93", // ac
        "69c0066ebd817f461cb84e99", // parking
        "69c0066ebd817f461cb84e9c"  // food
      ],

      nearbyPlaces: [
        { name: "MIT College", type: "college", distance: 0.5 },
        { name: "DMart", type: "mall", distance: 1.2 },
        { name: "Bus Stop", type: "transport", distance: 0.2 }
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
      {
        name: "wif",
        icon: "🛜"
      },
      {
        name: "a",
        icon: "🌬️"
      },
      {
        name: "laundr",
        icon: "🅿️"
      },
      {
        name: "parkin",
        icon: "🧺"
      },
      {
        name: "foo",
        icon: "🍱"
      },
      {
        name: "cct",
        icon: "📹"
      },
      {
        name: "ower backup",
        icon: "🔋"
      }
    ];

    // Insert without duplicates
    const inserted = [];

    for (let f of facilities) {
      const exists = await Facility.findOne({ name: f.name });
      if (!exists) {
        const newFacility = new Facility(f);
        await newFacility.save();
        inserted.push(newFacility);
      }
    }

    res.send({
      message: "Facilities added successfully",
      data: inserted
    });

  } catch (err) {
    res.status(500).send(err.message);
  }
});


const listingRoutes = require("./routes/admin/listing.routes");
app.use("/admin/listing", listingRoutes);


const user = require("./routes/user/listing.routes");
app.use("/listing", user);

const login = require("./routes/admin/login.routes");
app.use("/admin" , login)

