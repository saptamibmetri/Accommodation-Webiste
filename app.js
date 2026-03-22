
//- EXPRESS -//
const express = require("express")
const app = express();
const port = 8080;
const Listing = require("./models/admin/listing")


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

app.get("/testlisting", async (req, res) => {
  try {
    let simplelisting = new Listing({
      title: "Boys PG near MIT College",
      description: "Clean and affordable PG with food and WiFi included.",
      propertyType: "boys_pg",
      roomCapacity: 2,
      monthlyRent: 7500,
      deposit: 5000,

      location: {
        city: "Pune",
        area: "Kothrud",
        address: "Near MIT College Road, Kothrud"
      },

      contactNumber: "9876543210",

      facilities: [],

      nearbyPlaces: [
        {
          name: "MIT College",
          type: "college",
          distance: 0.5
        },
        {
          name: "DMart",
          type: "mall",
          distance: 1.2
        },
        {
          name: "Bus Stop",
          type: "transport",
          distance: 0.2
        }
      ],

      images: [
        {
          url: "https://www.google.com/url?sa=t&source=web&rct=j&url=https%3A%2F%2Fwww.your-space.in%2Fblogs%2Fimportant-things-to-have-at-hand-when-shifting-into-a-pg-hostel%2F&ved=0CBYQjRxqFwoTCPi7lI25s5MDFQAAAAAdAAAAABAH&opi=89978449",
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

const adminlisting = require("./routes/admin/listing.routes");

app.use('/admin/listing',adminlisting)

