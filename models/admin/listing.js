const mongoose = require("mongoose");

const listingSchema = new mongoose.Schema(
  {
    // 🏷️ Basic Info
    title: {
      type: String,
      required: true,
      trim: true,
    },

    // 📝 Description
    description: {
      type: String,
      required: true,
    },

    propertyType: {
      type: String,
      enum: ["Boys PG", "Girls PG", "Flat" , ],
      required: true,
      index: true,
    },

    // 👥 Room Capacity
   roomCapacity: {
  type: String,
  enum: [
    "Single Sharing",
    "Double Sharing",
    "Triple Sharing",
    "Quad Sharing",
    "Five Sharing"
  ],
  required: true,
  index: true,
},

    // 💰 Pricing
    monthlyRent: {
      type: Number,
      required: true,
      index: true,
    },

    deposit: {
      type: Number,
      default: 0,
    },

    // 📍 Location
    location: {
      city: {
        type: String,
        required: true,
        index: true,
      },
      area: {
        type: String,
        required: true,
        index: true,
      },
      address: {
        type: String,
        required: true,
      },

      // 🌍 Geo Coordinates (for map + nearby search)
      // coordinates: {
      //   type: {
      //     type: String,
      //     enum: ["Point"],
      //     default: "Point",
      //   },
      //   coordinates: {
      //     type: [Number], // [longitude, latitude]
      //   },
      // },
    },

    // 📞 Contact
    contactNumber: {
      type: String,
      required: true,
      trim: true,
      match: [/^[6-9]\d{9}$/, "Invalid phone number"],
    },

    // 🏢 Facilities (Reference)
    facilities: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Facility",
      default: [],
    },

    // 📜 Rules (House Rules)
    policies: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Policies",
      default: [],
    },

    // 📍 Nearby Places
    nearbyPlaces: [
      {
        name: {
          type: String,
          required: true,
          trim: true,
        },
        type: {
          type: String, // grocery, gym, hospital, etc.
          required: true,
          lowercase: true,
          trim: true,
          index: true,
        },

        distance: {
          type: Number, // in KM
          min: 0,
        },
      },
    ],

    // 📸 Images
    images: [
      {
        url: {
          type: String,
          required: true,
        },
        public_id: {
          type: String,
          required: true,
        },
      },
    ],

    // 📊 Availability
    status: {
      type: String,
      enum: ["available", "occupied"],
      default: "available",
      index: true,
    },

    availableFrom: {
      type: Date,
    },
  },
  { timestamps: true }
);

// 🔥 Indexes
// listingSchema.index({ "nearbyPlaces.type": 1 });
listingSchema.index({ "location.coordinates": "2dsphere" });

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;