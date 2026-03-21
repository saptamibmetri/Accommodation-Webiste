
//- EXPRESS -//
const express = require("express")
const app = express();
const port = 8080;

// Server Start
app.listen(port, () => {
  console.log(`Server running at ${port}`);
});

// MONGOOSE
const mongoose = require("mongoose");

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


const adminlisting = require("./routes/admin/listing.routes");
app.use('/admin/listing',adminlisting)

