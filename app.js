
//- EXPRESS -//
const express = require("express")
const app = express();
const port = 8080;

// Server Start
app.listen(port, () => {
  console.log(`Server running at ${port}`);
});

const adminlisting = require("./routes/admin/listing.routes");
app.use('/admin/listing',adminlisting)

